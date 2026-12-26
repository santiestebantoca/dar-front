import { computed, reactive, ref, watch } from 'vue'
import { textoPaginacion, totalPaginas } from '@/lib/paginacion'
import type { Id } from '@/types/backend'
import type { RaReportesParams } from '@/types/api'
import type { BusquedaCampo, OrdenObjeto } from '@/types/models'
import { useRaReportesQuery, useRaReportesContadoresQuery } from './useRaReportes'

const LIMIT_DEFAULT = 20

/** Estado local de la pantalla de despacho manual RA. */
export function useRaManualLista(areaId: () => Id | null | undefined) {
  const showAll = ref(true)
  const search = ref<BusquedaCampo | null>(null)
  const orderObj = ref<OrdenObjeto>({ field: 'folio', direction: 'desc' })
  const pageRef = ref(1)
  const limit = ref(LIMIT_DEFAULT)

  // Cambios de búsqueda, orden o filtro reinician a página 1 de forma síncrona
  watch([search, orderObj, showAll], () => { pageRef.value = 1 }, { flush: 'sync' })

  const params = computed<RaReportesParams>(() => {
    const resultado: RaReportesParams = {
      area_id: areaId() ?? undefined,
      page: pageRef.value,
      limit: limit.value,
    }
    if (orderObj.value.field) {
      resultado.order = orderObj.value.field
      resultado.direction = orderObj.value.direction
    }
    if (search.value) {
      const campo = search.value.field
      const op = campo.match(/(==|>=|<=)$/)
      if (op) {
        resultado.search_field = campo.slice(0, -2)
        resultado.search_op = op[1]
      } else {
        resultado.search_field = campo
      }
      resultado.search_value = search.value.value
    }
    if (!showAll.value) resultado.dispatched = 0
    return resultado
  })

  const query = useRaReportesQuery(params)
  const contadores = useRaReportesContadoresQuery(areaId)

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
