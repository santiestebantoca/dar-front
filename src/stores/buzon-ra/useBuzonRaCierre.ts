import { useMutation, useQueryCache } from '@pinia/colada'
import { buzonRaApi as api } from '@/api/buzon-ra'
import { queryKeys } from '@/lib/query-keys'
import type { BuzonRaCierreRequest, BuzonRaCierreResp } from '@/types/api'

export function useBuzonRaCierre() {
  const queryCache = useQueryCache()

  return useMutation<BuzonRaCierreResp, BuzonRaCierreRequest>({
    mutation: data => api.cerrar(data),

    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.buzon.reportes.ra.listas() })
    },

    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.buzon.reportes.ra.listas() })
    },
  })
}
