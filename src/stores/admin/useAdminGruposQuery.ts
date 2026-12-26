import { useQuery } from '@pinia/colada'
import { adminApi as api } from '@/api/admin'
import { queryKeys } from '@/lib/query-keys'
import type { AdminGruposResponse } from '@/types/api'
import type { Grupo } from '@/types/models'
import { computed } from 'vue'

const STALE_TIME = 1000 * 60 * 5

export function useAdminGruposQuery() {
  const { data, isPending, isLoading, status, refetch } = useQuery<AdminGruposResponse>({
    key: () => queryKeys.admin.grupos.lista({}),
    query: api.getGrupos,
    staleTime: STALE_TIME,
  })

  // En la UI administrativa el nombre visible es "nombre - descripción"
  const grupos = computed<Grupo[]>(() =>
    (data.value?.data ?? []).map(grupo => ({
      ...grupo,
      nombre: grupo.descripcion ? `${grupo.nombre} - ${grupo.descripcion}` : grupo.nombre,
    }))
  )

  return {
    grupos,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
