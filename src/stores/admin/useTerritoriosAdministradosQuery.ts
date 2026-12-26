import { useQuery } from '@pinia/colada'
import { adminApi as api } from '@/api/admin'
import { queryKeys } from '@/lib/query-keys'
import type { TerritoriosAdministradosResponse } from '@/types/api'
import type { TerritorioAdministrado } from '@/types/models'
import { computed } from 'vue'

const STALE_TIME = 1000 * 60 * 5

export function useTerritoriosAdministradosQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<TerritoriosAdministradosResponse>({
    key: () => queryKeys.admin.territoriosAdministrados.lista({}),
    query: api.getTerritoriosAdministrados,
    staleTime: STALE_TIME,
  })

  const territorios = computed<TerritorioAdministrado[]>(() => data.value?.data ?? [])

  return {
    territorios,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
