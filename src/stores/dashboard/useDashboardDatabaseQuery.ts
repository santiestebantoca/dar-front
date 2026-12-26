import { useQuery } from '@pinia/colada'
import { dashboardApi as api } from '@/api/dashboard'
import { queryKeys } from '@/lib/query-keys'
import type { DashboardDatabaseResponse } from '@/types/api'

export function useDashboardDatabaseQuery() {
  const { data, isPending, isLoading, refetch, status } = useQuery<DashboardDatabaseResponse>({
    key: () => queryKeys.dashboard.database.lista({}),
    query: api.getDatabase,
  })

  return {
    database: data,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
