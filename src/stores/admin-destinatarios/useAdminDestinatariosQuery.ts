import { useQuery } from '@pinia/colada'
import { adminDestinatariosApi as api } from '@/api/admin-destinatarios'
import { queryKeys } from '@/lib/query-keys'
import type {
  AdminDestinatariosListaResponse,
  AdminDestinatariosParams,
  MetaPaginada,
} from '@/types/api'
import type { AdminDestinatarioListaItem } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useAdminDestinatariosQuery(params: MaybeRefOrGetter<AdminDestinatariosParams> = {}) {
  const { data, isPending, isLoading, refetch, status } = useQuery<AdminDestinatariosListaResponse>({
    key: () => queryKeys.destinatarios.lista(toValue(params)),
    query: () => api.getAll(toValue(params)),
    placeholderData: (previousData) => previousData,
  })

  const destinatarios = computed<AdminDestinatarioListaItem[]>(() =>
    (data.value?.data ?? []).map(item => ({
      id: item.id,
      nombre: item.nombre,
      activo: Boolean(item.activo),
    }))
  )

  return {
    destinatarios,
    dataRaw: data,
    meta: computed<MetaPaginada | undefined>(() => data.value?.meta as MetaPaginada | undefined),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
