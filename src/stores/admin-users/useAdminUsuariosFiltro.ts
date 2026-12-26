import { computed, ref } from 'vue'
import type { Id } from '@/types/backend'
import type { AdminUsuariosParams } from '@/types/api'

export interface AdminUsuariosFiltroPayload {
  name?: string | null
  territorio?: Id | null
  area?: Id | null
  group?: Id | null
  no_area?: boolean
  blocked?: boolean
}

export function useAdminUsuariosFiltro() {
  const name = ref<string | null>(null)
  const territorio = ref<Id | null>(null)
  const area = ref<Id | null>(null)
  const group = ref<Id | null>(null)
  const no_area = ref(false)
  const blocked = ref(false)

  const filtro = computed<AdminUsuariosParams>(() => ({
    ...name.value ? { name: name.value } : {},
    ...no_area.value ? { no_area: true } : {},
    ...!no_area.value && area.value ? { area: area.value } : {},
    ...!no_area.value && !area.value && territorio.value ? { territorio: territorio.value } : {},
    ...group.value ? { group: group.value } : {},
    ...blocked.value ? { blocked: true } : {},
  }))

  const isFiltered = computed(() => Boolean(Object.keys(filtro.value).length))

  const aplicar = (valores: AdminUsuariosFiltroPayload) => {
    name.value = valores.name || null
    territorio.value = valores.territorio ?? null
    area.value = valores.area ?? null
    group.value = valores.group ?? null
    no_area.value = Boolean(valores.no_area)
    blocked.value = Boolean(valores.blocked)
  }

  const reset = () => aplicar({})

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
    reset,
  }
}
