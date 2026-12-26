import { computed, ref, watch } from 'vue'
import { textoPaginacion, totalPaginas } from '@/lib/paginacion'
import { useAdminZonasFiltro } from './useAdminZonasFiltro'
import { useAdminZonasQuery } from './useAdminZonasQuery'
import type { AdminZonasParams } from '@/types/api'

const LIMIT_DEFAULT = 10

export function useAdminZonasLista() {
  const {
    nombre, descripcion, territorio, area,
    filtro, isFiltered, aplicar, reset: resetFiltro,
  } = useAdminZonasFiltro()

  const page = ref(1)
  const limit = ref(LIMIT_DEFAULT)

  watch(filtro, () => { page.value = 1 }, { flush: 'sync' })

  const params = computed<AdminZonasParams>(() => ({
    ...filtro.value,
    page: page.value,
    limit: limit.value,
  }))

  const { zonas, meta, isPending, isLoading, refetch } = useAdminZonasQuery(params)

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
    descripcion,
    territorio,
    area,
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
    zonas,
    isPending,
    isLoading,
    refetch,
    reset,
  }
}
