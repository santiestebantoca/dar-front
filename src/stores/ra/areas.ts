import { useQuery } from '@pinia/colada'
import { raApi as api } from '@/api/ra'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type { RaAreaParams, RaAsignacionesResponse, RaCentralesResponse, RaZonasResponse } from '@/types/api'
import type { RaAsignacion, RaCentral, RaZona } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const sinArea = (areaId: MaybeRefOrGetter<Id | null | undefined>) => () => {
  const valor = toValue(areaId)
  return valor !== null && valor !== undefined && valor !== ''
}

const paramsDe = (areaId: MaybeRefOrGetter<Id | null | undefined>) =>
  computed<RaAreaParams>(() => ({ area_id: toValue(areaId) ?? undefined }))

export function useRaZonasQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const params = paramsDe(areaId)
  const { data, isPending, isLoading, status, refetch } = useQuery<RaZonasResponse>({
    key: () => queryKeys.ra.zonas.lista(params.value),
    query: () => api.getZonas(params.value),
    enabled: sinArea(areaId),
  })
  return {
    zonas: computed<RaZona[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useRaCentralesQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const params = paramsDe(areaId)
  const { data, isPending, isLoading, status, refetch } = useQuery<RaCentralesResponse>({
    key: () => queryKeys.ra.centrales.lista(params.value),
    query: () => api.getCentrales(params.value),
    enabled: sinArea(areaId),
  })
  return {
    centrales: computed<RaCentral[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useRaAsignacionesQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const params = paramsDe(areaId)
  const { data, isPending, isLoading, status, refetch } = useQuery<RaAsignacionesResponse>({
    key: () => queryKeys.ra.asignaciones.lista(params.value),
    query: () => api.getAsignaciones(params.value),
    enabled: sinArea(areaId),
  })
  return {
    asignaciones: computed<RaAsignacion[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}
