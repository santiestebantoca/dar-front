import { useMutation, useQueryCache } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse } from '@/types/api'
import type { AdminUsuarioAreaPayload } from '@/types/models'

export function useAdminUsuarioAreaAdd() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, AdminUsuarioAreaPayload>({
    mutation: data => api.addArea(data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.usuarios.detalles() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.usuarios.detalles() })
    },
  })
}
