import { computed, reactive, ref } from 'vue'
import { ordenarPorCampo } from '@/lib/colecciones'
import type { Id } from '@/types/backend'
import type { RaOrden, BusquedaCampo, OrdenObjeto } from '@/types/models'
import { useRaOrdenesQuery } from './useRaOrdenes'

const claveOrden = (orden: Pick<RaOrden, 'idorden' | 'idregion'>) =>
  `${orden.idorden}|${orden.idregion}`

export function useRaOrdenesLista(areaId: () => Id | null | undefined) {
  const query = useRaOrdenesQuery(areaId)
  const showAll = ref(false)
  const search = ref<BusquedaCampo | null>(null)
  const orderObj = ref<OrdenObjeto>({ field: 'orden', direction: 'asc' })
  const procesados = ref<string[]>([])

  const count = computed(() => {
    const rows = query.ordenes.value
    const dispatched = rows.filter(orden => (orden.despachado ?? 0) > 0).length
    return { all: rows.length, dispatched, notDispatched: rows.length - dispatched }
  })

  const data = computed<RaOrden[]>(() => {
    let rows = query.ordenes.value
    if (!showAll.value) {
      rows = rows.filter(orden =>
        !orden.despachado || procesados.value.includes(claveOrden(orden))
      )
    }
    if (search.value) {
      const campo = search.value.field
      const texto = search.value.value.toUpperCase()
      rows = rows.filter(orden => {
        const valor = (orden as unknown as Record<string, unknown>)[campo]
        return String(valor ?? '').toUpperCase().includes(texto)
      })
    }
    return ordenarPorCampo(rows, orderObj.value.field, orderObj.value.direction)
  })

  const status = reactive({
    loaded: computed(() => query.status.value === 'success'),
    loading: computed(() => query.isLoading.value || query.isPending.value),
  })

  const marcarProcesados = (items: Pick<RaOrden, 'idorden' | 'idregion'>[]) => {
    const keys = items.map(claveOrden)
    procesados.value = [...new Set([...procesados.value, ...keys])]
  }

  return reactive({
    data,
    showAll,
    search,
    count,
    orderObj,
    status,
    get: () => query.refetch(),
    marcarProcesados,
  })
}
