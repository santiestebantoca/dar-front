import { useQuery } from '@pinia/colada'
import { apkApi as api } from '@/api/apk'
import { queryKeys } from '@/lib/query-keys'
import type { ApkInfo } from '@/types/models'

export function useApkQuery() {
  const { data, isPending, isLoading, refetch, status } = useQuery<ApkInfo>({
    key: () => queryKeys.apk.lista({}),
    query: api.get,
    staleTime: 1000 * 60 * 5,
  })

  return {
    data,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
