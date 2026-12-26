import { useQuery } from '@pinia/colada'
import { buzonApi as api } from '@/api/buzon'
import { queryKeys } from '@/lib/query-keys'
import type { BuzonClavesResponse } from '@/types/api'
import type { ClaveCierre } from '@/types/models'
import { computed } from 'vue'

export function useBuzonClavesQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonClavesResponse>({
    key: () => queryKeys.buzon.claves.lista({}),
    query: api.getClaves,
    staleTime: 1000 * 60 * 5,
  })

  const claves = computed<ClaveCierre[]>(() => data.value?.data ?? [])

  return {
    claves,
    isPending,
    isLoading,
    isSuccess: computed(() => status.value === 'success'),
    status,
    refetch,
  }
}
