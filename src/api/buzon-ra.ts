import { api } from './client'
import type {
  BuzonRaCierreRequest,
  BuzonRaCierreResp,
  BuzonRaReportesParams,
  BuzonRaReportesResponse,
} from '@/types/api'

export const buzonRaApi = {
  getReportes: (params: BuzonRaReportesParams = {}) =>
    api.get<BuzonRaReportesResponse>('/buzon_ra/reportes', { params }).then(res => res.data),
  cerrar: (data: BuzonRaCierreRequest) =>
    api.post<BuzonRaCierreResp>('/buzon_ra/cierre', data).then(res => res.data),
}
