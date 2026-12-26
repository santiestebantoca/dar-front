import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse } from '@/types/api'
import type { AdminDestinatarioAreaPayload } from '@/types/models'

export function useAdminDestinatarioAreaRemove() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, AdminDestinatarioAreaPayload>({
    mutation: data => api.removeArea(data),

    onMutate: () => { queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() }) },
    onSuccess: () => { queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() }) },
  })
}
