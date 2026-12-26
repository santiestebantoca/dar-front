import { api } from './client'
import type {
  BuzonTpOpcionesResponse,
  BuzonTpReporteResponse,
  BuzonTpReportesParams,
  BuzonTpReportesResponse,
  BuzonTpReporteUpdateRequest,
  Id,
} from '@/types/api'
import type { BuzonTpReporteDetalle } from '@/types/models'

export const buzonTpApi = {
  getReportes: (params: BuzonTpReportesParams = {}) =>
    api.get<BuzonTpReportesResponse>('/buzon_tp/reportes', { params }).then(res => res.data),
  getReporte: (id: Id) =>
    api.get<BuzonTpReporteResponse>(`/buzon_tp/reporte/${id}`).then(res => res.data),
  updateReporte: (id: Id, data: BuzonTpReporteUpdateRequest) =>
    api.put<BuzonTpReporteDetalle>(`/buzon_tp/reporte/${id}`, data).then(res => res.data),
  getOpciones: (id: Id) =>
    api.get<BuzonTpOpcionesResponse>(`/buzon_tp/options/${id}`).then(res => res.data),
}
