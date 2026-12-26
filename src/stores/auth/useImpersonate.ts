import { useMutation, useQueryCache } from '@pinia/colada'
import { authApi as api } from '@/api/auth'
import { queryKeys } from '@/lib/query-keys'
import type { AuthUser } from '@/types/models'
import type { Id } from '@/types/backend'

export function useImpersonate() {
  const queryCache = useQueryCache()

  return useMutation<AuthUser | null, Id>({
    mutation: (userId = 0) => api.impersonate(userId),

    onSuccess: (data) => {
      queryCache.setQueryData(queryKeys.auth.user(), () => data)
      window.location.reload()
    },
  })
}
