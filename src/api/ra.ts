import { api } from './client'
import type {
  CreatedResponse,
  Id,
  RaAreaParams,
  RaAsignacionCreateRequest,
  RaAsignacionesResponse,
  RaCentralesResponse,
  RaDespachadoCreateRequest,
  RaDespachadoOsCreateRequest,
  RaDespachadoOsParams,
  RaDespachadoOsResponse,
  RaDespachadoOsUpdateRequest,
  RaDespachadoParams,
  RaDespachadoResponse,
  RaDespachadoUpdateRequest,
  RaOrdenesParams,
  RaOrdenesResponse,
  RaReportesParams,
  RaReportesResponse,
  RaZonasResponse,
  UpdatedResponse,
} from '@/types/api'

export const raApi = {
  getZonas: (params: RaAreaParams = {}) =>
    api.get<RaZonasResponse>('/ra/zonas', { params }).then(res => res.data),
  getCentrales: (params: RaAreaParams = {}) =>
    api.get<RaCentralesResponse>('/ra/centrales', { params }).then(res => res.data),
  getAsignaciones: (params: RaAreaParams = {}) =>
    api.get<RaAsignacionesResponse>('/ra/asignaciones', { params }).then(res => res.data),
  createAsignacion: (data: RaAsignacionCreateRequest) =>
    api.post<CreatedResponse>('/ra/asignaciones', data).then(res => res.data),
  deleteAsignacion: (id: Id) =>
    api.delete<UpdatedResponse>(`/ra/asignaciones/${id}`).then(res => res.data),
  getReportes: (params: RaReportesParams = {}) =>
    api.get<RaReportesResponse>('/ra/reportes', { params }).then(res => res.data),
  getDespachado: (params: RaDespachadoParams) =>
    api.get<RaDespachadoResponse>('/ra/despachado', { params }).then(res => res.data),
  updateDespachado: (data: RaDespachadoUpdateRequest) =>
    api.put<UpdatedResponse>('/ra/despachado', data).then(res => res.data),
  despachar: (data: RaDespachadoCreateRequest) =>
    api.post<string | number>('/ra/despachado', data).then(res => res.data),
  getOrdenes: (params: RaOrdenesParams = {}) =>
    api.get<RaOrdenesResponse>('/ra/ordenes', { params }).then(res => res.data),
  getDespachadoOs: (params: RaDespachadoOsParams) =>
    api.get<RaDespachadoOsResponse>('/ra/despachado_os', { params }).then(res => res.data),
  updateDespachadoOs: (data: RaDespachadoOsUpdateRequest) =>
    api.put<UpdatedResponse>('/ra/despachado_os', data).then(res => res.data),
  despacharOs: (data: RaDespachadoOsCreateRequest) =>
    api.post<string | number>('/ra/despachado_os', data).then(res => res.data),
}
