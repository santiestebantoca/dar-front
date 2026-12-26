import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse } from '@/types/api'
import type { AdminDestinatarioAreaPayload } from '@/types/models'

export function useAdminDestinatarioAreaAdd() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, AdminDestinatarioAreaPayload>({
    mutation: data => api.addArea(data),

    onMutate: () => { queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() }) },
    onSuccess: () => { queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() }) },
  })
}
