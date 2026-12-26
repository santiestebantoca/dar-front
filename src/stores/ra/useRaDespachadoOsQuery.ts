import { useMutation, useQuery, useQueryCache } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import { prettyAge } from '@/lib/formato'
import type {
  RaDespachadoOsParams,
  RaDespachadoOsResponse,
  RaDespachadoOsUpdateRequest,
  UpdatedResponse,
} from '@/types/api'
import type { RaDespachadoVista } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const aVista = (rows: RaDespachadoOsResponse): RaDespachadoVista[] =>
  rows.map((despacho) => {
    const ultima = despacho.fechas.length ? despacho.fechas[despacho.fechas.length - 1] : null
    return {
      ...despacho,
      prettyAge: prettyAge(despacho.days),
      buzonOff: Boolean(ultima?.buzon_deshabilitado),
    }
  })

export function useRaDespachadoOsQuery(
  params: MaybeRefOrGetter<RaDespachadoOsParams>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<RaDespachadoVista[]>({
    key: () => queryKeys.ra.despachadosOs.lista(toValue(params)),
    query: () => api.getDespachadoOs(toValue(params)).then(aVista),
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

export function useRaDespachadoOsUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, RaDespachadoOsUpdateRequest>({
    mutation: data => api.updateDespachadoOs(data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.ra.despachadosOs.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.ra.despachadosOs.listas() })
    },
  })
}
