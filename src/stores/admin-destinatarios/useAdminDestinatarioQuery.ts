import { useQuery } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { AdminDestinatarioDetalle, AdminDestinatarioVista } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const aVista = (detalle: AdminDestinatarioDetalle): AdminDestinatarioVista => ({
  ...detalle,
  activo: Boolean(detalle.activo),
  name: `${detalle.nombre ?? ''} ${detalle.apellidos ?? ''}`.trim(),
})

export function useAdminDestinatarioQuery(id: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(id)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, refetch, status } = useQuery<AdminDestinatarioDetalle>({
    key: () => queryKeys.destinatarios.detalle(toValue(id) ?? 'nuevo'),
    query: () => api.getById(toValue(id) as Id),
    enabled: habilitado,
  })

  const destinatario = computed<AdminDestinatarioVista | undefined>(() =>
    data.value ? aVista(data.value) : undefined
  )

  return {
    destinatario,
    dataRaw: data,
    isPending,
    isLoading,
    status,
    refetch,
  }
}
