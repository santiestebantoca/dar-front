import { useStorage } from '@vueuse/core'
import { computed, ref } from 'vue'
import type { ClaveCierreVista } from '@/types/models'
import { useBuzonClavesQuery } from './useBuzonClavesQuery'

/** Composable local del widget de selección de claves de cierre del buzón. */
export function useClavesWidget() {
  const { claves, isPending, isLoading, status } = useBuzonClavesQuery()
  const search = ref<string | null>(null)

  // Historial de claves usadas en la sesión (misma clave de localStorage)
  const historyIds = useStorage<number[]>('dar_stores_buzon_cierre_claves', [])

  const data = computed<ClaveCierreVista[]>(() =>
    claves.value.map(clave => ({
      id: clave.id,
      clave: clave.clave,
      tipo: clave.tipo_clave,
      caption: clave.descripcion ?? '',
      search: clave.clave,
    }))
  )

  const singleOption = computed(() => data.value.length === 1 ? data.value[0] : null)

  const history = {
    add: (id: number) => {
      historyIds.value = [id, ...historyIds.value.filter(item => item !== id)]
    },
    del: (id: number) => {
      historyIds.value = historyIds.value.filter(item => item !== id)
    },
  }

  const widget = computed<ClaveCierreVista[]>(() => {
    if (data.value.length <= 1) return []
    const texto = (search.value?.trim() ?? '').toUpperCase()

    const conHistorial = (items: ClaveCierreVista[]) => {
      const encontrados: ClaveCierreVista[] = []
      const excluidos: number[] = []
      historyIds.value.every((id) => {
        const encontrado = items.find(item => item.id === id)
        if (encontrado) {
          encontrados.push({ ...encontrado, history: true })
          excluidos.push(id)
        }
        return encontrados.length !== 8
      })
      return { encontrados, excluidos }
    }

    if (texto) {
      const filtrados = data.value.filter(item =>
        item.search.toUpperCase().includes(texto)
      )
      const { encontrados, excluidos } = conHistorial(filtrados)
      return [
        ...encontrados,
        ...filtrados.filter(item => !excluidos.includes(item.id)),
      ]
    }

    return conHistorial(data.value).encontrados
  })

  return {
    search,
    widget,
    history,
    singleOption,
    isPending,
    isLoading,
    status,
  }
}
