import { useMutation, useQueryCache } from '@pinia/colada'
import { adminZonasApi as api } from '@/api/admin-zonas'
import { queryKeys } from '@/lib/query-keys'
import type { DeletedResponse, Id } from '@/types/api'

export function useAdminZonaDelete() {
  const queryCache = useQueryCache()

  return useMutation<DeletedResponse, Id>({
    mutation: id => api.delete(id),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.zonas.listas() })
      queryCache.cancelQueries({ key: queryKeys.zonas.detalles() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.zonas.listas() })
      queryCache.invalidateQueries({ key: queryKeys.zonas.detalles() })
    },
  })
}
