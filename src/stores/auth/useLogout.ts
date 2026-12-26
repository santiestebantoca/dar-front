import { useMutation, useQueryCache } from '@pinia/colada'
import { authApi as api } from '@/api/auth'
import { queryKeys } from '@/lib/query-keys'
import type { AuthUser } from '@/types/models'

export function useLogout() {
  const queryCache = useQueryCache()

  return useMutation<AuthUser | null, void>({
    mutation: () => api.logout(),

    onSuccess: () => {
      queryCache.setQueryData(queryKeys.auth.user(), () => null)
      // Los datos de dominios del usuario saliente quedan marcados como obsoletos.
      void queryCache.invalidateQueries(undefined, false)
    },
  })
}
