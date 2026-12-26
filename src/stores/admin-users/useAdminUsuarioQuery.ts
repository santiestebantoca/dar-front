import { useQuery } from '@pinia/colada'
import { adminUsersApi as api } from '@/api/admin-users'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { AdminUsuarioDetalle, AdminUsuarioVista } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const aVista = (detalle: AdminUsuarioDetalle): AdminUsuarioVista => ({
  ...detalle,
  name: [detalle.first_name, detalle.last_name].filter(Boolean).join(' ').trim(),
  blocked: detalle.registration_key === 'blocked',
})

export function useAdminUsuarioQuery(id: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(id)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, refetch, status } = useQuery<AdminUsuarioDetalle>({
    key: () => queryKeys.usuarios.detalle(toValue(id) ?? 'nuevo'),
    query: () => api.getById(toValue(id) as Id),
    enabled: habilitado,
  })

  const usuario = computed<AdminUsuarioVista | undefined>(() =>
    data.value ? aVista(data.value) : undefined
  )

  return {
    usuario,
    dataRaw: data,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
