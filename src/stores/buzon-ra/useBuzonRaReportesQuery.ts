import { useQuery } from '@pinia/colada'
import { buzonRaApi as api } from '@/api/buzon-ra'
import { queryKeys } from '@/lib/query-keys'
import type { BuzonRaReportesParams, BuzonRaReportesResponse } from '@/types/api'
import type { BuzonRaReporte } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useBuzonRaReportesQuery(
  params: MaybeRefOrGetter<BuzonRaReportesParams> = {},
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonRaReportesResponse>({
    key: () => queryKeys.buzon.reportes.ra.lista(toValue(params)),
    query: () => api.getReportes(toValue(params)),
  })

  return {
    reportes: computed<BuzonRaReporte[]>(() => data.value?.data ?? []),
    meta: computed(() => data.value?.meta),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
