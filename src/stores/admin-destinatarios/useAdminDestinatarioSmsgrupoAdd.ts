import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse } from '@/types/api'
import type { AdminDestinatarioSmsgrupoPayload } from '@/types/models'

export function useAdminDestinatarioSmsgrupoAdd() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, AdminDestinatarioSmsgrupoPayload>({
    mutation: data => api.addSmsgrupo(data),

    onMutate: () => { queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() }) },
    onSuccess: () => { queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() }) },
  })
}
