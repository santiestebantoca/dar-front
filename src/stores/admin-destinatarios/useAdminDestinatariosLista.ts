import { computed, ref, watch } from 'vue'
import { textoPaginacion, totalPaginas } from '@/lib/paginacion'
import { useAdminDestinatariosFiltro } from './useAdminDestinatariosFiltro'
import { useAdminDestinatariosQuery } from './useAdminDestinatariosQuery'
import type { AdminDestinatariosParams } from '@/types/api'

const LIMIT_DEFAULT = 10

export function useAdminDestinatariosLista() {
  const {
    nombre, clave, pin, telefono, territorio, area, grupo, smsgrupo, no_area, no_activo,
    filtro, isFiltered, aplicar, reset: resetFiltro,
  } = useAdminDestinatariosFiltro()

  const page = ref(1)
  const limit = ref(LIMIT_DEFAULT)

  watch(filtro, () => { page.value = 1 }, { flush: 'sync' })

  const params = computed<AdminDestinatariosParams>(() => ({
    ...filtro.value,
    page: page.value,
    limit: limit.value,
  }))

  const { destinatarios, meta, isPending, isLoading, refetch } = useAdminDestinatariosQuery(params)

  const total = computed(() => meta.value?.total ?? 0)
  const pages = computed(() => totalPaginas(total.value, limit.value))
  watch(pages, (valor) => { if (page.value > valor) page.value = valor })

  const text = computed(() => textoPaginacion(page.value, limit.value, total.value))
  const prevDisabled = computed(() => page.value <= 1)
  const nextDisabled = computed(() => page.value >= pages.value)
  const prev = () => { if (page.value > 1) page.value-- }
  const next = () => { if (page.value < pages.value) page.value++ }
  const first = () => { page.value = 1 }

  const reset = () => {
    resetFiltro()
    page.value = 1
  }

  return {
    nombre,
    clave,
    pin,
    telefono,
    territorio,
    area,
    grupo,
    smsgrupo,
    no_area,
    no_activo,
    filtro,
    isFiltered,
    aplicar,
    page,
    limit,
    total,
    pages,
    text,
    prevDisabled,
    nextDisabled,
    prev,
    next,
    first,
    destinatarios,
    isPending,
    isLoading,
    refetch,
    reset,
  }
}
