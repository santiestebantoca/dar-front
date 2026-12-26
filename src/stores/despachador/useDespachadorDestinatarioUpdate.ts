import { useMutation, useQueryCache } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import { queryKeys } from '@/lib/query-keys'
import type { DespachadorDestinatarioUpdateRequest, Id, UpdatedResponse } from '@/types/api'

export interface DespachadorDestinatarioUpdateVariables {
  id: Id
  data: DespachadorDestinatarioUpdateRequest
}

export function useDespachadorDestinatarioUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, DespachadorDestinatarioUpdateVariables>({
    mutation: ({ id, data }) => api.updateDestinatario(id, data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },
  })
}
