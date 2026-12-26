import { useMutation, useQueryCache } from '@pinia/colada'
import { dashboardApi as api } from '@/api/dashboard'
import { queryKeys } from '@/lib/query-keys'
import type { DashboardDatabaseDeleteRequest, DeletedResponse } from '@/types/api'

export function useDashboardDatabaseDelete() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, DashboardDatabaseDeleteRequest>({
    mutation: tabla => api.deleteDatabase(tabla),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.dashboard.database.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.dashboard.database.listas() })
    },
  })
}
