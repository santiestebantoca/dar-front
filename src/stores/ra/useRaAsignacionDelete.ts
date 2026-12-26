import { useMutation, useQueryCache } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import type { Id, UpdatedResponse } from '@/types/api'

export function useRaAsignacionDelete() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, Id>({
    mutation: id => api.deleteAsignacion(id),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.ra.asignaciones.listas() })
      queryCache.cancelQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.ra.asignaciones.listas() })
      queryCache.invalidateQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },
  })
}
