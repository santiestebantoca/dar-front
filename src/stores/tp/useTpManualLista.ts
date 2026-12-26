import { computed, reactive, ref, watch } from 'vue'
import { textoPaginacion, totalPaginas } from '@/lib/paginacion'
import type { Id } from '@/types/backend'
import type { TpReportesParams } from '@/types/api'
import type { BusquedaCampo, OrdenObjeto } from '@/types/models'
import { useTpReportesQuery, useTpReportesContadoresQuery } from './useTpReportes'

const LIMIT_DEFAULT = 20
const ORDER_MAP: Record<string, string> = {
  alarma: 'codigos_de_alarma',
}

/** Estado local de la pantalla de despacho manual TP. */
export function useTpManualLista(areaId: () => Id | null | undefined) {
  const showAll = ref(true)
  const search = ref<BusquedaCampo | null>(null)
  const orderObj = ref<OrdenObjeto>({ field: 'id', direction: 'asc' })
  const pageRef = ref(1)
  const limit = ref(LIMIT_DEFAULT)

  watch([search, orderObj, showAll], () => { pageRef.value = 1 }, { flush: 'sync' })

  const params = computed<TpReportesParams>(() => {
    const resultado: TpReportesParams = {
      area_id: areaId() ?? undefined,
      page: pageRef.value,
      limit: limit.value,
    }
    if (orderObj.value.field) {
      resultado.order = ORDER_MAP[orderObj.value.field] ?? orderObj.value.field
      resultado.direction = orderObj.value.direction
    }
    if (search.value) {
      resultado.search_field = search.value.field
      resultado.search_value = search.value.value
    }
    if (!showAll.value) resultado.dispatched = 0
    return resultado
  })

  const query = useTpReportesQuery(params)
  const contadores = useTpReportesContadoresQuery(areaId)

  const updated = ref<number | null>(null)
  watch(query.reportes, () => {
    if (query.status.value === 'success') updated.value = Date.now()
  }, { immediate: true })

  const status = reactive({
    loaded: computed(() => query.status.value === 'success'),
    updated: computed(() => updated.value),
    loading: computed(() => query.isLoading.value || query.isPending.value),
  })

  const count = reactive({
    all: computed(() => contadores.all.value),
    notDispatched: computed(() => contadores.notDispatched.value),
    dispatched: computed(() => contadores.dispatched.value),
  })

  const total = computed(() => query.meta.value?.total ?? 0)
  const pages = computed(() => totalPaginas(total.value, limit.value))
  watch(pages, (valor) => { if (pageRef.value > valor) pageRef.value = valor })

  const page = reactive({
    text: computed(() => textoPaginacion(pageRef.value, limit.value, total.value)),
    prevDisabled: computed(() => pageRef.value <= 1),
    nextDisabled: computed(() => pageRef.value >= pages.value),
    prev: () => { if (pageRef.value > 1) pageRef.value-- },
    next: () => { if (pageRef.value < pages.value) pageRef.value++ },
    first: () => { pageRef.value = 1 },
  })

  return reactive({
    data: computed(() => query.reportes.value),
    showAll,
    search,
    orderObj,
    count,
    status,
    page,
    get: () => query.refetch(),
  })
}
