import { api } from './client'
import type {
  BuzonAsignacionesParams,
  BuzonAsignacionesResponse,
  BuzonClavesResponse,
  BuzonPendingParams,
  BuzonPendingResponse,
} from '@/types/api'

export const buzonApi = {
  getClaves: () =>
    api.get<BuzonClavesResponse>('/buzon/claves').then(res => res.data),
  getPending: (params: BuzonPendingParams = {}) =>
    api.get<BuzonPendingResponse>('/buzon/pending', { params }).then(res => res.data),
  getAsignaciones: (params: BuzonAsignacionesParams = {}) =>
    api.get<BuzonAsignacionesResponse>('/buzon/asignaciones', { params }).then(res => res.data),
}
