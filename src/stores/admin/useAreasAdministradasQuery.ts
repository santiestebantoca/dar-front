import { useQuery } from '@pinia/colada'
import { adminApi as api } from '@/api/admin'
import { queryKeys } from '@/lib/query-keys'
import type { AreasAdministradasResponse } from '@/types/api'
import type { AreaAdministrada } from '@/types/models'
import type { Id } from '@/types/backend'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const STALE_TIME = 1000 * 60 * 5

export function useAreasAdministradasQuery(
  territorio: MaybeRefOrGetter<Id | null | undefined> = null,
) {
  const { data, isPending, isLoading, status, refetch } = useQuery<AreasAdministradasResponse>({
    key: () => queryKeys.admin.areasAdministradas.lista({}),
    query: api.getAreasAdministradas,
    staleTime: STALE_TIME,
  })

  const allAreas = computed<AreaAdministrada[]>(() => data.value?.data ?? [])
  const areas = computed<AreaAdministrada[]>(() => {
    const valor = toValue(territorio)
    if (valor === null || valor === undefined || valor === '') return allAreas.value
    return allAreas.value.filter(area => Number(area.territorio_id) === Number(valor))
  })

  return {
    areas,
    allAreas,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
