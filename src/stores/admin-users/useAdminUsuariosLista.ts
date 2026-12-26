import { computed, ref, watch } from 'vue'
import { textoPaginacion, totalPaginas } from '@/lib/paginacion'
import { useAdminUsuariosFiltro } from './useAdminUsuariosFiltro'
import { useAdminUsuariosQuery } from './useAdminUsuariosQuery'
import type { AdminUsuariosParams } from '@/types/api'

const LIMIT_DEFAULT = 10

export function useAdminUsuariosLista() {
  const {
    name, territorio, area, group, no_area, blocked,
    filtro, isFiltered, aplicar, reset: resetFiltro,
  } = useAdminUsuariosFiltro()

  const page = ref(1)
  const limit = ref(LIMIT_DEFAULT)

  // Al cambiar un filtro se vuelve a la página 1 de forma síncrona
  watch(filtro, () => { page.value = 1 }, { flush: 'sync' })

  const params = computed<AdminUsuariosParams>(() => ({
    ...filtro.value,
    page: page.value,
    limit: limit.value,
  }))

  const { usuarios, meta, isPending, isLoading, refetch } = useAdminUsuariosQuery(params)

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
    name,
    territorio,
    area,
    group,
    no_area,
    blocked,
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
    usuarios,
    isPending,
    isLoading,
    refetch,
    reset,
  }
}
