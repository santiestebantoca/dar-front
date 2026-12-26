import { useMutation, useQuery, useQueryCache } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type {
  RaDespachadoOsCreateRequest,
  RaOrdenesParams,
  RaOrdenesResponse,
} from '@/types/api'
import type { RaOrden } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useRaOrdenesQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const params = computed<RaOrdenesParams>(() => ({ area_id: toValue(areaId) ?? undefined }))
  const habilitado = () => {
    const valor = toValue(areaId)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, status, refetch } = useQuery<RaOrdenesResponse>({
    key: () => queryKeys.ra.ordenes.lista(params.value),
    query: () => api.getOrdenes(params.value),
    enabled: habilitado,
  })

  return {
    ordenes: computed<RaOrden[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useRaDespacharOs() {
  const queryCache = useQueryCache()

  return useMutation<
    string | number | (string | number)[],
    RaDespachadoOsCreateRequest | RaDespachadoOsCreateRequest[]
  >({
    mutation: (variables) => {
      if (Array.isArray(variables)) {
        return Promise.all(variables.map(item => api.despacharOs(item)))
      }
      return api.despacharOs(variables)
    },
    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.ra.ordenes.listas() })
      queryCache.cancelQueries({ key: queryKeys.ra.despachadosOs.listas() })
    },
    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.ra.ordenes.listas() })
      queryCache.invalidateQueries({ key: queryKeys.ra.despachadosOs.listas() })
    },
  })
}


