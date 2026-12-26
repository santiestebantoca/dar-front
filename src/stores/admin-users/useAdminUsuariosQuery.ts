import { useQuery } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { AdminUsuariosListaResponse, AdminUsuariosParams, MetaPaginada } from '@/types/api'
import type { AdminUsuarioFila } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useAdminUsuariosQuery(params: MaybeRefOrGetter<AdminUsuariosParams> = {}) {
  const { data, isPending, isLoading, refetch, status } = useQuery<AdminUsuariosListaResponse>({
    key: () => queryKeys.usuarios.lista(toValue(params)),
    query: () => api.getAll(toValue(params)),
    placeholderData: (previousData) => previousData,
  })

  const usuarios = computed<AdminUsuarioFila[]>(() =>
    (data.value?.data ?? []).map(item => ({
      id: item.id,
      name: item.name,
      blocked: item.registration_key === 'blocked',
    }))
  )

  return {
    usuarios,
    dataRaw: data,
    meta: computed<MetaPaginada | undefined>(() => data.value?.meta as MetaPaginada | undefined),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
