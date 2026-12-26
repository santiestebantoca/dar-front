import { useQuery } from '@pinia/colada'
import { infoApi as api } from '@/api/info'
import { queryKeys } from '@/lib/query-keys'
import type { InfoResponse } from '@/types/api'
import type { InfoItem } from '@/types/models'
import { computed } from 'vue'

export function useInfoQuery() {
  const { data, isPending, isLoading, refetch, status } = useQuery<InfoResponse>({
    key: () => queryKeys.info.lista({}),
    query: api.getAll,
    staleTime: 0,
  })

  const items = computed<InfoItem[]>(() => data.value?.data ?? [])

  return {
    items,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
