import { useQuery } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import { queryKeys } from '@/lib/query-keys'
import type { DespachadorGruposResponse } from '@/types/api'
import type { DespachadorGrupo } from '@/types/models'
import { computed } from 'vue'

export function useDespachadorGruposQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<DespachadorGruposResponse>({
    key: () => queryKeys.despachador.grupos.lista({}),
    query: api.getGrupos,
    staleTime: 1000 * 60 * 5,
  })

  const grupos = computed<DespachadorGrupo[]>(() => data.value?.data ?? [])

  return {
    grupos,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
