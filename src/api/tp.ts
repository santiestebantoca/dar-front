import { api } from './client'
import type {
  CreatedResponse,
  Id,
  RaAreaParams,
  RaDespachadoResponse,
  TpAsignacionCreateRequest,
  TpAsignacionesResponse,
  TpDespachadoCreateRequest,
  TpDespachadoParams,
  TpDespachadoUpdateRequest,
  TpReportesParams,
  TpReportesResponse,
  TpZonasResponse,
  UpdatedResponse,
} from '@/types/api'

export const tpApi = {
  getZonas: (params: RaAreaParams = {}) =>
    api.get<TpZonasResponse>('/tp/zonas', { params }).then(res => res.data),
  getAsignaciones: (params: RaAreaParams = {}) =>
    api.get<TpAsignacionesResponse>('/tp/asignaciones', { params }).then(res => res.data),
  createAsignacion: (data: TpAsignacionCreateRequest) =>
    api.post<CreatedResponse>('/tp/asignaciones', data).then(res => res.data),
  deleteAsignacion: (id: Id) =>
    api.delete<UpdatedResponse>(`/tp/asignaciones/${id}`).then(res => res.data),
  getReportes: (params: TpReportesParams = {}) =>
    api.get<TpReportesResponse>('/tp/reportes', { params }).then(res => res.data),
  getDespachado: (params: TpDespachadoParams) =>
    api.get<RaDespachadoResponse>('/tp/despachado', { params }).then(res => res.data),
  updateDespachado: (data: TpDespachadoUpdateRequest) =>
    api.put<UpdatedResponse>('/tp/despachado', data).then(res => res.data),
  despachar: (data: TpDespachadoCreateRequest) =>
    api.post<string | number>('/tp/despachado', data).then(res => res.data),
}
