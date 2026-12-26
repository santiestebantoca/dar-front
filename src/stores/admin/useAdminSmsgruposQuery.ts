import { useQuery } from '@pinia/colada'
import { adminApi as api } from '@/api/admin'
import { queryKeys } from '@/lib/query-keys'
import type { AdminSmsgruposResponse } from '@/types/api'
import type { Smsgrupo } from '@/types/models'
import { computed } from 'vue'

const STALE_TIME = 1000 * 60 * 5

export function useAdminSmsgruposQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<AdminSmsgruposResponse>({
    key: () => queryKeys.admin.smsgrupos.lista({}),
    query: api.getSmsgrupos,
    staleTime: STALE_TIME,
  })

  const smsgrupos = computed<Smsgrupo[]>(() => data.value?.data ?? [])

  return {
    smsgrupos,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
