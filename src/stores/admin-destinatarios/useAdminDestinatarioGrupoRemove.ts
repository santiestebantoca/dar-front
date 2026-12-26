import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse } from '@/types/api'
import type { AdminDestinatarioGrupoPayload } from '@/types/models'

export function useAdminDestinatarioGrupoRemove() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, AdminDestinatarioGrupoPayload>({
    mutation: data => api.removeGrupo(data),

    onMutate: () => { queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() }) },
    onSuccess: () => { queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() }) },
  })
}
