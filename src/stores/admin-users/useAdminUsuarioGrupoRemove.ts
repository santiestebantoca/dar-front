import { useMutation, useQueryCache } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse } from '@/types/api'
import type { AdminUsuarioGrupoPayload } from '@/types/models'

export function useAdminUsuarioGrupoRemove() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, AdminUsuarioGrupoPayload>({
    mutation: data => api.removeGrupo(data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.usuarios.detalles() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.usuarios.detalles() })
    },
  })
}
