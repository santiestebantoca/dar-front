import { useQuery } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type {
  MetaPaginada,
  RaReportesParams,
  RaReportesResponse,
} from '@/types/api'
import type { RaReporte } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useRaReportesQuery(
  params: MaybeRefOrGetter<RaReportesParams> = {},
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<RaReportesResponse>({
    key: () => queryKeys.ra.reportes.lista(toValue(params)),
    query: () => api.getReportes(toValue(params)),
    placeholderData: (previousData) => previousData,
  })

  return {
    reportes: computed<RaReporte[]>(() => data.value?.data ?? []),
    meta: computed<MetaPaginada | undefined>(() => data.value?.meta as MetaPaginada | undefined),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

/** Contadores totales del Área (independientes de la página/filtros del listado). */
export function useRaReportesContadoresQuery(
  areaId: MaybeRefOrGetter<Id | null | undefined>,
) {
  const habilitado = () => {
    const valor = toValue(areaId)
    return valor !== null && valor !== undefined && valor !== ''
  }
  const area = () => toValue(areaId) ?? undefined

  const todosQuery = useQuery<RaReportesResponse>({
    key: () => queryKeys.ra.reportes.contador({ area_id: area(), tipo: 'todos' }),
    query: () => api.getReportes({ area_id: area(), page: 1, limit: 1 }),
    enabled: habilitado,
  })

  const pendientesQuery = useQuery<RaReportesResponse>({
    key: () => queryKeys.ra.reportes.contador({ area_id: area(), tipo: 'pendientes' }),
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
