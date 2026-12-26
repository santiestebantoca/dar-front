import { computed, ref } from 'vue'
import type { Id } from '@/types/backend'
import type { AdminZonasParams } from '@/types/api'

export interface AdminZonasFiltroPayload {
  nombre?: string | null
  descripcion?: string | null
  territorio?: Id | null
  area?: Id | null
}

export function useAdminZonasFiltro() {
  const nombre = ref<string | null>(null)
  const descripcion = ref<string | null>(null)
  const territorio = ref<Id | null>(null)
  const area = ref<Id | null>(null)

  const filtro = computed<AdminZonasParams>(() => ({
    ...nombre.value ? { nombre: nombre.value } : {},
    ...descripcion.value ? { descripcion: descripcion.value } : {},
    ...area.value ? { area: area.value } : {},
    ...territorio.value ? { territorio: territorio.value } : {},
  }))

  const isFiltered = computed(() => Boolean(Object.keys(filtro.value).length))

  const aplicar = (valores: AdminZonasFiltroPayload) => {
    nombre.value = valores.nombre || null
    descripcion.value = valores.descripcion || null
    territorio.value = valores.territorio ?? null
    area.value = valores.area ?? null
  }

  const reset = () => aplicar({})

  return {
    nombre,
    descripcion,
    territorio,
    area,
    filtro,
    isFiltered,
    aplicar,
    reset,
  }
}
