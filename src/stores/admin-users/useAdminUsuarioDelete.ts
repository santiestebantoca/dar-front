import { useMutation, useQueryCache } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse, Id } from '@/types/api'

export function useAdminUsuarioDelete() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, Id>({
    mutation: id => api.delete(id),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.usuarios.listas() })
      queryCache.cancelQueries({ key: queryKeys.usuarios.detalles() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.usuarios.listas() })
      queryCache.invalidateQueries({ key: queryKeys.usuarios.detalles() })
    },
  })
}
