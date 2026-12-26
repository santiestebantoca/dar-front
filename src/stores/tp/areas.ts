import { useMutation, useQuery, useQueryCache } from '@pinia/colada'
import { tpApi as api } from '@/api/tp'
import { queryKeys } from '@/lib/query-keys'
import type { Id } from '@/types/backend'
import type {
  CreatedResponse,
  RaAreaParams,
  TpAsignacionCreateRequest,
  TpAsignacionesResponse,
  TpZonasResponse,
  UpdatedResponse,
} from '@/types/api'
import type { TpAsignacion, TpZona } from '@/types/models'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'

const sinArea = (areaId: MaybeRefOrGetter<Id | null | undefined>) => () => {
  const valor = toValue(areaId)
  return valor !== null && valor !== undefined && valor !== ''
}

const paramsDe = (areaId: MaybeRefOrGetter<Id | null | undefined>) =>
  computed<RaAreaParams>(() => ({ area_id: toValue(areaId) ?? undefined }))

export function useTpZonasQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const params = paramsDe(areaId)
  const { data, isPending, isLoading, status, refetch } = useQuery<TpZonasResponse>({
    key: () => queryKeys.tp.zonas.lista(params.value),
    query: () => api.getZonas(params.value),
    enabled: sinArea(areaId),
  })
  return {
    zonas: computed<TpZona[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useTpAsignacionesQuery(areaId: MaybeRefOrGetter<Id | null | undefined>) {
  const params = paramsDe(areaId)
  const { data, isPending, isLoading, status, refetch } = useQuery<TpAsignacionesResponse>({
    key: () => queryKeys.tp.asignaciones.lista(params.value),
    query: () => api.getAsignaciones(params.value),
    enabled: sinArea(areaId),
  })
  return {
    asignaciones: computed<TpAsignacion[]>(() => data.value?.data ?? []),
    isPending,
    isLoading,
    status,
    refetch,
  }
}

export function useTpAsignacionCreate() {
  const queryCache = useQueryCache()

  return useMutation<CreatedResponse, TpAsignacionCreateRequest>({
    mutation: data => api.createAsignacion(data),
    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.tp.asignaciones.listas() })
      queryCache.cancelQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },
    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.tp.asignaciones.listas() })
      queryCache.invalidateQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },
  })
}

export function useTpAsignacionDelete() {
  const queryCache = useQueryCache()

  return useMutation<UpdatedResponse, Id>({
    mutation: id => api.deleteAsignacion(id),
    onMutate: () => {
      queryCache.cancelQueries({ key: queryKeys.tp.asignaciones.listas() })
      queryCache.cancelQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },
    onSuccess: () => {
      queryCache.invalidateQueries({ key: queryKeys.tp.asignaciones.listas() })
      queryCache.invalidateQueries({ key: queryKeys.despachador.destinatarios.listas() })
    },
  })
}
