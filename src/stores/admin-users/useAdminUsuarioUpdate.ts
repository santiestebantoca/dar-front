import { useMutation, useQueryCache } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { UpdatedResponse } from '@/types/api'
import type { AdminUsuarioUpdate } from '@/types/models'

export interface AdminUsuarioUpdateVariables {
  id: Id
  data: AdminUsuarioUpdate
}

export function useAdminUsuarioUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, AdminUsuarioUpdateVariables>({
    mutation: ({ id, data }) => api.update(id, data),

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
