import { computed, ref } from 'vue'
import type { Id } from '@/types/backend'
import type { AdminDestinatariosParams } from '@/types/api'

export interface AdminDestinatariosFiltroPayload {
  nombre?: string | null
  clave?: string | null
  pin?: string | number | null
  telefono?: string | number | null
  territorio?: Id | null
  area?: Id | null
  grupo?: Id | null
  smsgrupo?: Id | null
  no_area?: boolean
  no_activo?: boolean
}

export function useAdminDestinatariosFiltro() {
  const nombre = ref<string | null>(null)
  const clave = ref<string | null>(null)
  const pin = ref<string | number | null>(null)
  const telefono = ref<string | number | null>(null)
  const territorio = ref<Id | null>(null)
  const area = ref<Id | null>(null)
  const grupo = ref<Id | null>(null)
  const smsgrupo = ref<Id | null>(null)
  const no_area = ref(false)
  const no_activo = ref(false)

  const filtro = computed<AdminDestinatariosParams>(() => ({
    ...nombre.value ? { nombre: nombre.value } : {},
    ...clave.value ? { clave: clave.value } : {},
    ...pin.value !== null && pin.value !== '' ? { pin: pin.value } : {},
    ...telefono.value !== null && telefono.value !== '' ? { telefono: telefono.value } : {},
    ...no_area.value ? { no_area: true } : {},
    ...!no_area.value && area.value ? { area: area.value } : {},
    ...!no_area.value && !area.value && territorio.value ? { territorio: territorio.value } : {},
    ...grupo.value ? { grupo: grupo.value } : {},
    ...smsgrupo.value ? { smsgrupo: smsgrupo.value } : {},
    ...no_activo.value ? { no_activo: true } : {},
  }))

  const isFiltered = computed(() => Boolean(Object.keys(filtro.value).length))

  const aplicar = (valores: AdminDestinatariosFiltroPayload) => {
    nombre.value = valores.nombre || null
    clave.value = valores.clave || null
    pin.value = valores.pin ?? null
    telefono.value = valores.telefono ?? null
    territorio.value = valores.territorio ?? null
    area.value = valores.area ?? null
    grupo.value = valores.grupo ?? null
    smsgrupo.value = valores.smsgrupo ?? null
    no_area.value = Boolean(valores.no_area)
    no_activo.value = Boolean(valores.no_activo)
  }

  const reset = () => aplicar({})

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
    reset,
  }
}
