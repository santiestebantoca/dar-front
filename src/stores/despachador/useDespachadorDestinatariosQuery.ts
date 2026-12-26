import { useQuery } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { DespachadorDestinatariosResponse } from '@/types/api'
import type { DespachadorDestinatario } from '@/types/models'
import { computed, reactive, toValue, type MaybeRefOrGetter } from 'vue'
import { useDespachadorUi } from './useDespachadorUi'

export function useDespachadorDestinatariosQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(areaId)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, status, refetch } = useQuery<DespachadorDestinatariosResponse>({
    key: () => queryKeys.despachador.destinatarios.lista({ area_id: toValue(areaId) }),
    query: () => api.getDestinatarios({ area_id: toValue(areaId) }),
    enabled: habilitado,
  })

  const destinatarios = computed<DespachadorDestinatario[]>(() => data.value?.data ?? [])

  return {
    destinatarios,
    isPending,
    isLoading,
    status,
    refetch,
  }
}

/** Destinatarios del área filtrados por el estado de interfaz compartido de grupos. */
export function useDespachadorDestinatarios(
  areaId: MaybeRefOrGetter<Id | null | undefined>,
) {
  const query = useDespachadorDestinatariosQuery(areaId)
  const ui = useDespachadorUi()

  const data = computed<DespachadorDestinatario[]>(() => {
    const rows = query.destinatarios.value
    const grupos = ui.grupos
    if (!grupos?.length) return rows
    return rows.filter(destinatario =>
      destinatario.grupos.split(', ').some(grupo => grupos.includes(grupo))
    )
  })

  const count = reactive({
    all: computed(() => query.destinatarios.value.length),
    active: computed(() => query.destinatarios.value.filter(d => d.activo).length),
    inactive: computed(() =>
      query.destinatarios.value.length - query.destinatarios.value.filter(d => d.activo).length
    ),
  })

  const status = reactive({
    loaded: computed(() => query.status.value === 'success' && !query.isPending.value),
    loading: computed(() => query.isPending.value || query.isLoading.value),
    updated: computed(() => query.status.value === 'success'),
  })

  return {
    data,
    dataRaw: query.destinatarios,
    count,
    status,
    isPending: query.isPending,
    isLoading: query.isLoading,
    refetch: query.refetch,
  }
}
