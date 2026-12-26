import { useQuery } from '@pinia/colada'
import { dashboardApi as api } from '@/api/dashboard'
import { queryKeys } from '@/lib/query-keys'
import type { DashboardSmsParams, DashboardSmsResponse } from '@/types/api'
import type { DashboardSmsSerieItem } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import type { DashboardChartData } from './useDashboardScriptsQuery'

export interface DashboardSmsVista {
  data: DashboardChartData
  promedio: number
  total: number
  serie: DashboardSmsSerieItem[]
}

export function useDashboardSmsQuery(
  periodo: MaybeRefOrGetter<number | string | undefined> = 1,
) {
  const params = computed<DashboardSmsParams>(() => ({ periodo: toValue(periodo) }))

  const { data, isPending, isLoading, refetch, status } = useQuery<DashboardSmsResponse>({
    key: () => queryKeys.dashboard.sms.lista(params.value),
    query: () => api.getSms(params.value),
  })

  const vista = computed<DashboardSmsVista>(() => {
    const raw = data.value
    if (!raw) {
      return {
        data: { labels: [], datasets: [{ label: 'Cantidad', data: [] }] },
        promedio: 0,
        total: 0,
        serie: [],
      }
    }
    return {
      data: {
        labels: raw.serie.map(item => String(item.time)),
        datasets: [{ label: 'Cantidad', data: raw.serie.map(item => item.cantidad) }],
      },
      promedio: raw.total,
      total: raw.total,
      serie: raw.serie,
    }
  })

  return {
    vista,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
