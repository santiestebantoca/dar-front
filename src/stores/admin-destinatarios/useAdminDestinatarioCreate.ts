import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse } from '@/types/api'
import type { AdminDestinatarioCreate } from '@/types/models'

export function useAdminDestinatarioCreate() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, AdminDestinatarioCreate>({
    mutation: data => api.create(data),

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
