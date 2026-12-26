import { useMutation, useQuery, useQueryCache } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import { prettyAge } from '@/lib/formato'
import type {
  RaDespachadoCreateRequest,
  RaDespachadoParams,
  RaDespachadoResponse,
  RaDespachadoUpdateRequest,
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

export function useRaDespachadoQuery(
  params: MaybeRefOrGetter<RaDespachadoParams>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<RaDespachadoVista[]>({
    key: () => queryKeys.ra.despachados.lista(toValue(params)),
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

export function useRaDespachadoUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, RaDespachadoUpdateRequest>({
    mutation: data => api.updateDespachado(data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.ra.despachados.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.ra.despachados.listas() })
    },
  })
}

export function useRaDespachar() {
  const queryCache = useQueryCache()

  return useMutation<
    string | number | (string | number)[],
    RaDespachadoCreateRequest | RaDespachadoCreateRequest[]
  >({
    mutation: (variables) => {
      if (Array.isArray(variables)) {
        return Promise.all(variables.map(item => api.despachar(item)))
      }
      return api.despachar(variables)
    },
    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.ra.reportes.listas() })
      queryCache.cancelQueries({ key: queryKeys.ra.despachados.listas() })
    },
    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.ra.reportes.listas() })
      queryCache.invalidateQueries({ key: queryKeys.ra.despachados.listas() })
    },
  })
}
