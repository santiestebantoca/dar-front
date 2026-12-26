import { api } from './client'
import type {
  DashboardDatabaseDeleteRequest,
  DashboardDatabaseResponse,
  DashboardScriptsParams,
  DashboardScriptsResponse,
  DashboardSmsParams,
  DashboardSmsResponse,
  DeletedResponse,
} from '@/types/api'

export const dashboardApi = {
  getDatabase: () =>
    api.get<DashboardDatabaseResponse>('/dashboard/database').then(res => res.data),
  deleteDatabase: (tabla: DashboardDatabaseDeleteRequest) =>
    api.delete<DeletedResponse>(`/dashboard/database/${tabla}`).then(res => res.data),
  getScripts: (params: DashboardScriptsParams = {}) =>
    api.get<DashboardScriptsResponse>('/dashboard/scripts', { params }).then(res => res.data),
  getSms: (params: DashboardSmsParams = {}) =>
    api.get<DashboardSmsResponse>('/dashboard/sms', { params }).then(res => res.data),
}
