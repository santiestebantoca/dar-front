import { api } from './client'
import type {
  AdminAuthgroupsResponse,
  AdminGruposResponse,
  AdminSmsgruposResponse,
  AreasAdministradasResponse,
  TerritoriosAdministradosResponse,
} from '@/types/api'

export const adminApi = {
  getAreasAdministradas: () =>
    api.get<AreasAdministradasResponse>('/admin/areas_administradas').then(res => res.data),
  getTerritoriosAdministrados: () =>
    api.get<TerritoriosAdministradosResponse>('/admin/territorios_administrados').then(res => res.data),
  getGrupos: () =>
    api.get<AdminGruposResponse>('/admin/grupos').then(res => res.data),
  getSmsgrupos: () =>
    api.get<AdminSmsgruposResponse>('/admin/smsgrupos').then(res => res.data),
  getAuthgroups: () =>
    api.get<AdminAuthgroupsResponse>('/admin/authgroup').then(res => res.data),
}
