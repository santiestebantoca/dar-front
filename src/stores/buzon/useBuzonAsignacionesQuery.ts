import { useQuery } from '@pinia/colada'
import { buzonApi as api } from '@/api/buzon'
import { queryKeys } from '@/lib/query-keys'
import type { BuzonAsignacionesParams, BuzonAsignacionesResponse } from '@/types/api'
import type { BuzonAsignaciones } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useBuzonAsignacionesQuery(
  params: MaybeRefOrGetter<BuzonAsignacionesParams> = {},
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonAsignacionesResponse>({
    key: () => queryKeys.buzon.asignaciones.lista(toValue(params)),
    query: () => api.getAsignaciones(toValue(params)),
    enabled: () => toValue(enabled),
    staleTime: 0,
  })

  const asignaciones = computed<BuzonAsignaciones>(() => data.value ?? { ra: [], tp: [] })
  const count = computed(() => ({
    ra: asignaciones.value.ra.length,
    tp: asignaciones.value.tp.length,
  }))

  return {
    asignaciones,
    count,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
