import { useQuery } from '@pinia/colada'
import { buzonTpApi as api } from '@/api/buzon-tp'
import { queryKeys } from '@/lib/query-keys'
import type { BuzonTpReportesParams, BuzonTpReportesResponse } from '@/types/api'
import type { BuzonTpReporte } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useBuzonTpReportesQuery(
  params: MaybeRefOrGetter<BuzonTpReportesParams> = {},
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonTpReportesResponse>({
    key: () => queryKeys.buzon.reportes.tp.lista(toValue(params)),
    query: () => api.getReportes(toValue(params)),
  })

  return {
    reportes: computed<BuzonTpReporte[]>(() => data.value?.data ?? []),
    meta: computed(() => data.value?.meta),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
