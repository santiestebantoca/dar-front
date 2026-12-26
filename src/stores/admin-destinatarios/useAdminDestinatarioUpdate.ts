import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { UpdatedResponse } from '@/types/api'
import type { AdminDestinatarioUpdate } from '@/types/models'

export interface AdminDestinatarioUpdateVariables {
  id: Id
  data: AdminDestinatarioUpdate
}

export function useAdminDestinatarioUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, AdminDestinatarioUpdateVariables>({
    mutation: ({ id, data }) => api.update(id, data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.destinatarios.listas() })
      queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.destinatarios.listas() })
      queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() })
    },
  })
}
