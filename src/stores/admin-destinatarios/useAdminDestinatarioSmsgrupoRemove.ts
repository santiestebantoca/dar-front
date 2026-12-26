import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse } from '@/types/api'
import type { AdminDestinatarioSmsgrupoPayload } from '@/types/models'

export function useAdminDestinatarioSmsgrupoRemove() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, AdminDestinatarioSmsgrupoPayload>({
    mutation: data => api.removeSmsgrupo(data),

    onMutate: () => { queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() }) },
    onSuccess: () => { queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() }) },
  })
}
