import { useMutation, useQueryCache } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse, RaAsignacionCreateRequest } from '@/types/api'

export function useRaAsignacionCreate() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, RaAsignacionCreateRequest>({
    mutation: data => api.createAsignacion(data),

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
