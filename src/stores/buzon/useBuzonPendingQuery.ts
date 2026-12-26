import { useQuery } from '@pinia/colada'
import { buzonApi as api } from '@/api/buzon'
import { queryKeys } from '@/lib/query-keys'
import type { BuzonPendingParams, BuzonPendingResponse } from '@/types/api'
import type { BuzonPendientes } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useBuzonPendingQuery(
  params: MaybeRefOrGetter<BuzonPendingParams> = {},
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonPendingResponse>({
    key: () => queryKeys.buzon.pendientes.lista(toValue(params)),
    query: () => api.getPending(toValue(params)),
  })

  const pendientes = computed<BuzonPendientes>(() => data.value ?? { ra: 0, tp: 0 })

  return {
    pendientes,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
