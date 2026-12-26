import { useMutation, useQueryCache } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse } from '@/types/api'
import type { AdminDestinatarioGrupoPayload } from '@/types/models'

export function useAdminDestinatarioGrupoAdd() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, AdminDestinatarioGrupoPayload>({
    mutation: data => api.addGrupo(data),

    onMutate: () => { queryCache.cancelQueries({ key: queryKeys.destinatarios.detalles() }) },
    onSuccess: () => { queryCache.invalidateQueries({ key: queryKeys.destinatarios.detalles() }) },
  })
}
