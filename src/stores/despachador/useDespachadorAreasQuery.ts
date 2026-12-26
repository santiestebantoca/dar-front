import { useQuery } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import { queryKeys } from '@/lib/query-keys'
import type { DespachadorAreasResponse } from '@/types/api'
import type { DespachadorArea } from '@/types/models'
import { computed } from 'vue'

export function useDespachadorAreasQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<DespachadorAreasResponse>({
    key: () => queryKeys.despachador.areas.lista({}),
    query: api.getAreas,
    staleTime: 1000 * 60 * 5,
  })

  const areas = computed<DespachadorArea[]>(() => data.value?.data ?? [])

  return {
    areas,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
