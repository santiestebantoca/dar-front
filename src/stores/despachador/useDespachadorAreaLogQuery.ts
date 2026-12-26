import { useQuery } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { DespachadorAreasLogResponse } from '@/types/api'
import type { DespachadorAreaLog } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useDespachadorAreaLogQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(areaId)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, status, refetch } = useQuery<DespachadorAreasLogResponse>({
    key: () => queryKeys.despachador.historial.lista({ area_id: toValue(areaId) }),
    query: () => api.getAreaLog(toValue(areaId) as Id),
    enabled: habilitado,
  })

  return {
    log: computed<DespachadorAreaLog[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
