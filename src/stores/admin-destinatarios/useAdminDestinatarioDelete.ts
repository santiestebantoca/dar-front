import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse, Id } from '@/types/api'

export function useAdminDestinatarioDelete() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, Id>({
    mutation: id => api.delete(id),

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
