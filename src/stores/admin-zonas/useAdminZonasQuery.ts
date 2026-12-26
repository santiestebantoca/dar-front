import { useQuery } from '@pinia/colada'
import { adminZonasApi as api } from '@/api/admin-zonas'
import { queryKeys } from '@/lib/query-keys'
import type { AdminZonasListaResponse, AdminZonasParams, MetaPaginada } from '@/types/api'
import type { AdminZonaListaItem } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useAdminZonasQuery(params: MaybeRefOrGetter<AdminZonasParams> = {}) {
  const { data, isPending, isLoading, refetch, status } = useQuery<AdminZonasListaResponse>({
    key: () => queryKeys.zonas.lista(toValue(params)),
    query: () => api.getAll(toValue(params)),
    placeholderData: (previousData) => previousData,
  })

  const zonas = computed<AdminZonaListaItem[]>(() => data.value?.data ?? [])

  return {
    zonas,
    dataRaw: data,
    meta: computed<MetaPaginada | undefined>(() => data.value?.meta as MetaPaginada | undefined),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
