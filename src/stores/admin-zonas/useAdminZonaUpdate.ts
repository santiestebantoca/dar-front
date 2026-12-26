import { useMutation, useQueryCache } from '@pinia/colada'
import { adminZonasApi as api } from '@/api/admin-zonas'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { UpdatedResponse } from '@/types/api'
import type { AdminZonaUpdate } from '@/types/models'

export interface AdminZonaUpdateVariables {
  id: Id
  data: AdminZonaUpdate
}

export function useAdminZonaUpdate() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, AdminZonaUpdateVariables>({
    mutation: ({ id, data }) => api.update(id, data),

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
