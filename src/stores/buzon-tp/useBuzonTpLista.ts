import { computed, reactive, ref, watch } from 'vue'
import { filtrarPorCampos, opcionesUnicas, ordenarPorCampo } from '@/lib/colecciones'
import type { BuzonTpReporte, OrdenObjeto } from '@/types/models'
import { useBuzonTpReportesQuery } from './useBuzonTpReportesQuery'

type CampoFiltro = 'modelo' | 'codigos_de_alarma' | 'categoria' | 'estados_pendientes'
type Criterios = Partial<Record<CampoFiltro, string | undefined>>

/** Estado local de la lista de reportes TP del buzón (filtros, orden y cerrados). */
export function useBuzonTpLista() {
  const query = useBuzonTpReportesQuery()
  const cerrados = ref<(string | number)[]>([])

  const by = ref<Criterios>({
    modelo: undefined,
    codigos_de_alarma: undefined,
    categoria: undefined,
    estados_pendientes: undefined,
  })
  const filtrosAplicados = ref<Criterios>({})
  const apply = () => {
    filtrosAplicados.value = { ...by.value }
  }
  const reset = () => {
    by.value = {
      modelo: undefined,
      codigos_de_alarma: undefined,
      categoria: undefined,
      estados_pendientes: undefined,
    }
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

  const base = computed<BuzonTpReporte[]>(() =>
    query.reportes.value.filter(reporte => !cerrados.value.includes(reporte.numero_telefonico ?? ''))
  )

  const data = computed<BuzonTpReporte[]>(() => {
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
      modelo: opciones('modelo'),
      codigos_de_alarma: opciones('codigos_de_alarma'),
      categoria: opciones('categoria'),
      estados_pendientes: opciones('estados_pendientes'),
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

  const cerrarReporte = (numero: string | number) => {
    if (!cerrados.value.includes(numero)) cerrados.value = [...cerrados.value, numero]
  }

  return reactive({
    data,
    status,
    filter,
    order,
    get: () => query.refetch(),
    del: cerrarReporte,
  })
}
