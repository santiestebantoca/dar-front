import { useMutation, useQuery, useQueryCache } from '@pinia/colada'
import { tpApi as api } from '@/api/tp'
import { queryKeys } from '@/lib/query-keys'
import { prettyAge } from '@/lib/formato'
import type {
  RaDespachadoResponse,
  TpDespachadoCreateRequest,
  TpDespachadoParams,
  TpDespachadoUpdateRequest,
  UpdatedResponse,
} from '@/types/api'
import type { RaDespachadoVista } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const aVista = (rows: RaDespachadoResponse): RaDespachadoVista[] =>
  rows.map((despacho) => {
    const ultima = despacho.fechas.length ? despacho.fechas[despacho.fechas.length - 1] : null
    return {
      ...despacho,
      prettyAge: prettyAge(despacho.days),
      buzonOff: Boolean(ultima?.buzon_deshabilitado),
    }
  })

export function useTpDespachadoQuery(
  params: MaybeRefOrGetter<TpDespachadoParams>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<RaDespachadoVista[]>({
    key: () => queryKeys.tp.despachados.lista(toValue(params)),
    query: () => api.getDespachado(toValue(params)).then(aVista),
    enabled: () => toValue(enabled),
    staleTime: 0,
  })

  return {
    despachos: computed<RaDespachadoVista[] | undefined>(() => data.value),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useTpDespachadoUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, TpDespachadoUpdateRequest>({
    mutation: data => api.updateDespachado(data),
    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.tp.despachados.listas() })
    },
    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.tp.despachados.listas() })
    },
  })
}

export function useTpDespachar() {
  const queryCache = useQueryCache()

  return useMutation<
    string | number | (string | number)[],
    TpDespachadoCreateRequest | TpDespachadoCreateRequest[]
  >({
    mutation: (variables) => {
      if (Array.isArray(variables)) {
        return Promise.all(variables.map(item => api.despachar(item)))
      }
      return api.despachar(variables)
    },
    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.tp.reportes.listas() })
      queryCache.cancelQueries({ key: queryKeys.tp.despachados.listas() })
    },
    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.tp.reportes.listas() })
      queryCache.invalidateQueries({ key: queryKeys.tp.despachados.listas() })
    },
  })
}
