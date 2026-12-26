import { useQuery } from '@pinia/colada'
import { dashboardApi as api } from '@/api/dashboard'
import { queryKeys } from '@/lib/query-keys'
import type { DashboardScriptsParams, DashboardScriptsResponse } from '@/types/api'
import type { DashboardScriptSerieItem } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export interface DashboardChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
  }[]
}

export interface DashboardScriptsVista {
  data: DashboardChartData
  promedio: number | null
  maximo: number | null
  serie: DashboardScriptSerieItem[]
}

export function useDashboardScriptsQuery(
  periodo: MaybeRefOrGetter<number | string | undefined> = 1,
) {
  const params = computed<DashboardScriptsParams>(() => ({ periodo: toValue(periodo) }))

  const { data, isPending, isLoading, refetch, status } = useQuery<DashboardScriptsResponse>({
    key: () => queryKeys.dashboard.scripts.lista(params.value),
    query: () => api.getScripts(params.value),
  })

  const vista = computed<DashboardScriptsVista>(() => {
    const raw = data.value
    if (!raw) {
      return {
        data: { labels: [], datasets: [{ label: 'Promedio', data: [] }] },
        promedio: null,
        maximo: null,
        serie: [],
      }
    }
    return {
      data: {
        labels: raw.serie.map(item => String(item.time)),
        datasets: [{ label: 'Promedio', data: raw.serie.map(item => item.promedio) }],
      },
      promedio: raw.promedio,
      maximo: raw.maximo,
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
