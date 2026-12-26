import { computed, reactive, ref, watch } from 'vue'
import { filtrarPorCampos, opcionesUnicas, ordenarPorCampo } from '@/lib/colecciones'
import type { BuzonRaReporte, OrdenObjeto } from '@/types/models'
import { useBuzonRaReportesQuery } from './useBuzonRaReportesQuery'

type CampoFiltro = 'telefono' | 'problema' | 'grupo'
type Criterios = Partial<Record<CampoFiltro, string | undefined>>

const CAMPOS: CampoFiltro[] = ['telefono', 'problema', 'grupo']

/** Estado local de la lista de reportes RA del buzón (filtros, orden y cerrados). */
export function useBuzonRaLista() {
  const query = useBuzonRaReportesQuery()
  const cerrados = ref<number[]>([])

  const by = ref<Criterios>({
    telefono: undefined,
    problema: undefined,
    grupo: undefined,
  })
  const filtrosAplicados = ref<Criterios>({})
  const apply = () => {
    filtrosAplicados.value = { ...by.value }
  }
  const reset = () => {
    by.value = { telefono: undefined, problema: undefined, grupo: undefined }
    filtrosAplicados.value = {}
  }
  const filterOn = computed(() =>
    Object.values(filtrosAplicados.value).some(valor => valor !== undefined && valor !== '')
  )

  const orderBy = ref<OrdenObjeto>({ field: null, direction: 'asc' })
  const ordenAplicado = ref<OrdenObjeto>({ field: null, direction: 'asc' })
  const orderApply = () => {
    ordenAplicado.value = { ...orderBy.value }
  }
  const orderReset = () => {
    orderBy.value = { field: null, direction: 'asc' }
    ordenAplicado.value = { field: null, direction: 'asc' }
  }
  const orderOn = computed(() => Boolean(ordenAplicado.value.field))

  const base = computed<BuzonRaReporte[]>(() =>
    query.reportes.value.filter(reporte => !cerrados.value.includes(reporte.folio))
  )

  const data = computed<BuzonRaReporte[]>(() => {
    const filtrados = filtrarPorCampos(base.value, filtrosAplicados.value)
    return ordenarPorCampo(
      filtrados,
      ordenAplicado.value.field,
      ordenAplicado.value.direction,
    )
  })

  const opciones = (campo: CampoFiltro) => computed(() => {
    const criterios = { ...filtrosAplicados.value }
    delete criterios[campo]
    const items = filtrarPorCampos(base.value, criterios)
    return opcionesUnicas(items, campo)
  })

  const updated = ref<number | null>(null)
  watch(query.reportes, (valor) => {
    if (valor.length || query.status.value === 'success') updated.value = Date.now()
  }, { immediate: true })

  const status = reactive({
    loaded: computed(() => query.status.value === 'success'),
    updated: computed(() => updated.value),
    loading: computed(() => query.isLoading.value || query.isPending.value),
  })

  const filter = reactive({
    by,
    options: {
      telefono: opciones('telefono'),
      problema: opciones('problema'),
      grupo: opciones('grupo'),
    },
    on: filterOn,
    apply,
    reset,
  })

  const order = reactive({
    by: orderBy,
    on: orderOn,
    apply: orderApply,
    reset: orderReset,
  })

  const cerrarReporte = (folio: number) => {
    if (!cerrados.value.includes(folio)) cerrados.value = [...cerrados.value, folio]
  }

  return reactive({
    data,
    status,
    filter,
    order,
    get: () => query.refetch(),
    del: cerrarReporte,
    campos: CAMPOS,
  })
}
