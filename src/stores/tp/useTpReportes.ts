import { useQuery } from '@pinia/colada'
import { tpApi as api } from '@/api/tp'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { MetaPaginada, TpReportesParams, TpReportesResponse } from '@/types/api'
import type { TpReporte } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useTpReportesQuery(
  params: MaybeRefOrGetter<TpReportesParams> = {},
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<TpReportesResponse>({
    key: () => queryKeys.tp.reportes.lista(toValue(params)),
    query: () => api.getReportes(toValue(params)),
    placeholderData: (previousData) => previousData,
  })

  return {
    reportes: computed<TpReporte[]>(() => data.value?.data ?? []),
    meta: computed<MetaPaginada | undefined>(() => data.value?.meta as MetaPaginada | undefined),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

/** Contadores totales del Área (independientes de la página/filtros del listado). */
export function useTpReportesContadoresQuery(
  areaId: MaybeRefOrGetter<Id | null | undefined>,
) {
  const habilitado = () => {
    const valor = toValue(areaId)
    return valor !== null && valor !== undefined && valor !== ''
  }
  const area = () => toValue(areaId) ?? undefined

  const todosQuery = useQuery<TpReportesResponse>({
    key: () => queryKeys.tp.reportes.contador({ area_id: area(), tipo: 'todos' }),
    query: () => api.getReportes({ area_id: area(), page: 1, limit: 1 }),
    enabled: habilitado,
  })

  const pendientesQuery = useQuery<TpReportesResponse>({
    key: () => queryKeys.tp.reportes.contador({ area_id: area(), tipo: 'pendientes' }),
    query: () => api.getReportes({ area_id: area(), dispatched: 0, page: 1, limit: 1 }),
    enabled: habilitado,
  })

  const all = computed(() => todosQuery.data.value?.meta.total ?? 0)
  const notDispatched = computed(() => pendientesQuery.data.value?.meta.total ?? 0)
  const dispatched = computed(() => all.value - notDispatched.value)

  return {
    all,
    notDispatched,
    dispatched,
    isPending: computed(() =>
      todosQuery.isPending.value || pendientesQuery.isPending.value
    ),
    isLoading: computed(() =>
      todosQuery.isLoading.value || pendientesQuery.isLoading.value
    ),
  }
}
