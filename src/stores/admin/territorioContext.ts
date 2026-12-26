import { inject, provide, type MaybeRefOrGetter } from 'vue'
import type { Id } from '@/types/backend'

const ADMIN_TERRITORIO_KEY = Symbol('admin:territorio')

/** Comparte el territorio seleccionado en un filtro/formulario con sus selectores de área. */
export function provideAdminTerritorio(territorio: MaybeRefOrGetter<Id | null | undefined>) {
  provide(ADMIN_TERRITORIO_KEY, territorio)
}

/** Territorio activo del contexto administrativo (por defecto, ninguno). */
export function useAdminTerritorio(): MaybeRefOrGetter<Id | null | undefined> {
  return inject<MaybeRefOrGetter<Id | null | undefined>>(ADMIN_TERRITORIO_KEY, () => null)
}
