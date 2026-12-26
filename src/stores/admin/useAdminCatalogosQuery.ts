import { computed } from 'vue'
import { useAreasAdministradasQuery } from './useAreasAdministradasQuery'
import { useTerritoriosAdministradosQuery } from './useTerritoriosAdministradosQuery'
import { useAdminGruposQuery } from './useAdminGruposQuery'
import { useAdminSmsgruposQuery } from './useAdminSmsgruposQuery'
import { useAdminAuthgroupsQuery } from './useAdminAuthgroupsQuery'

/**
 * Carga combinada de los catálogos administrativos.
 * Comparte las claves de consulta con los hooks individuales: las vistas que
 * piden un catálogo concreto no duplican la petición.
 */
export function useAdminCatalogosQuery() {
  const areas = useAreasAdministradasQuery()
  const territorios = useTerritoriosAdministradosQuery()
  const grupos = useAdminGruposQuery()
  const smsgrupos = useAdminSmsgruposQuery()
  const authgroups = useAdminAuthgroupsQuery()

  const isLoading = computed(() =>
    [areas, territorios, grupos, smsgrupos, authgroups].some(
      hook => hook.isLoading.value || hook.isPending.value,
    )
  )

  return {
    areas,
    territorios,
    grupos,
    smsgrupos,
    authgroups,
    isLoading,
  }
}
