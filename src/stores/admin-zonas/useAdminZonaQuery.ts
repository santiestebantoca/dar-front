import { useQuery } from '@pinia/colada'
import { adminZonasApi as api } from '@/api/admin-zonas'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { AdminZonaDetalle } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useAdminZonaQuery(id: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(id)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, refetch, status } = useQuery<AdminZonaDetalle>({
    key: () => queryKeys.zonas.detalle(toValue(id) ?? 'nueva'),
    query: () => api.getById(toValue(id) as Id),
    enabled: habilitado,
  })

  return {
    zona: computed<AdminZonaDetalle | undefined>(() => data.value),
    dataRaw: data,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
