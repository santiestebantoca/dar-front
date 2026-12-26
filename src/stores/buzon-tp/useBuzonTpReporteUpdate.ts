import { useMutation, useQueryCache } from '@pinia/colada'
import { buzonTpApi as api } from '@/api/buzon-tp'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { BuzonTpReporteDetalle } from '@/types/models'
import type { BuzonTpReporteUpdateRequest } from '@/types/api'

export interface BuzonTpReporteUpdateVariables {
  id: Id
  data: BuzonTpReporteUpdateRequest
}

export function useBuzonTpReporteUpdate() {
  const queryCache = useQueryCache()

  return useMutation<BuzonTpReporteDetalle, BuzonTpReporteUpdateVariables>({
    mutation: ({ id, data }) => api.updateReporte(id, data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.buzon.reportes.tp.detalles() })
      queryCache.cancelQueries({ key: queryKeys.buzon.reportes.tp.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.buzon.reportes.tp.detalles() })
      queryCache.invalidateQueries({ key: queryKeys.buzon.reportes.tp.listas() })
    },
  })
}
