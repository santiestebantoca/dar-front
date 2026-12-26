import { useQuery } from '@pinia/colada'
import { buzonTpApi as api } from '@/api/buzon-tp'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { BuzonTpOpciones, BuzonTpReporteDetalle } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

export function useBuzonTpReporteQuery(id: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(id)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonTpReporteDetalle>({
    key: () => queryKeys.buzon.reportes.tp.detalle(toValue(id) ?? 'nuevo'),
    query: () => api.getReporte(toValue(id) as Id),
    enabled: habilitado,
  })

  return {
    reporte: computed<BuzonTpReporteDetalle>(() => data.value ?? {}),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useBuzonTpOpcionesQuery(id: MaybeRefOrGetter<Id | null | undefined>) {
  const habilitado = () => {
    const valor = toValue(id)
    return valor !== null && valor !== undefined && valor !== ''
  }

  const { data, isPending, isLoading, status, refetch } = useQuery<BuzonTpOpciones>({
    key: () => queryKeys.buzon.reportes.tp.opciones(toValue(id) ?? 'nuevo'),
    query: () => api.getOpciones(toValue(id) as Id),
    enabled: habilitado,
  })

  return {
    opciones: computed<BuzonTpOpciones>(() => data.value ?? {}),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
