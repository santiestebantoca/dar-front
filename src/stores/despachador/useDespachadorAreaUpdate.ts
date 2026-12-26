import { useMutation, useQueryCache } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import { queryKeys } from '@/lib/query-keys'
import type { DespachadorAreaUpdateRequest, Id, UpdatedResponse } from '@/types/api'

export interface DespachadorAreaUpdateVariables {
  id: Id
  data: DespachadorAreaUpdateRequest
}

export function useDespachadorAreaUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, DespachadorAreaUpdateVariables>({
    mutation: ({ id, data }) => api.updateArea(id, data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.despachador.areas.listas() })
      queryCache.cancelQueries({ key: queryKeys.despachador.historial.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.despachador.areas.listas() })
      queryCache.invalidateQueries({ key: queryKeys.despachador.historial.listas() })
    },
  })
}
