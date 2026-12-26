import { useQuery } from '@pinia/colada'
import { adminApi as api } from '@/api/admin'
import { queryKeys } from '@/lib/query-keys'
import type { AdminAuthgroupsResponse } from '@/types/api'
import type { AuthGroup } from '@/types/models'
import { computed } from 'vue'

const STALE_TIME = 1000 * 60 * 5

export function useAdminAuthgroupsQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<AdminAuthgroupsResponse>({
    key: () => queryKeys.admin.authgroup.lista({}),
    query: api.getAuthgroups,
    staleTime: STALE_TIME,
  })

  const authgroups = computed<AuthGroup[]>(() => data.value?.data ?? [])

  return {
    authgroups,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
