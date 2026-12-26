import { useMutation, useQueryCache } from '@pinia/colada'
import { adminZonasApi as api } from '@/api/admin-zonas'
import { queryKeys } from '@/lib/query-keys'
import type { CreatedResponse } from '@/types/api'
import type { AdminZonaCreate } from '@/types/models'

export function useAdminZonaCreate() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, AdminZonaCreate>({
    mutation: data => api.create(data),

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
