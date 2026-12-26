import { useMutation, useQueryCache } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse } from '@/types/api'
import type { AdminUsuarioAreaPayload } from '@/types/models'

export function useAdminUsuarioAreaRemove() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, AdminUsuarioAreaPayload>({
    mutation: data => api.removeArea(data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.usuarios.detalles() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.usuarios.detalles() })
    },
  })
}
