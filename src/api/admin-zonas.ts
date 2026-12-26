import { api } from './client'
import type {
  AdminZonaDetalleResponse,
  AdminZonasListaResponse,
  AdminZonasParams,
  CreatedResponse,
  DeletedResponse,
  Id,
  UpdatedResponse,
} from '@/types/api'
import type { AdminZonaCreate, AdminZonaUpdate } from '@/types/models'

export const adminZonasApi = {
  getAll: (params: AdminZonasParams = {}) =>
    api.get<AdminZonasListaResponse>('/admin_zonas/zonas', { params }).then(res => res.data),
  getById: (id: Id) =>
    api.get<AdminZonaDetalleResponse>(`/admin_zonas/zonas/${id}`).then(res => res.data),
  create: (data: AdminZonaCreate) =>
    api.post<CreatedResponse>('/admin_zonas/zonas', data).then(res => res.data),
  update: (id: Id, data: AdminZonaUpdate) =>
    api.put<UpdatedResponse>(`/admin_zonas/zonas/${id}`, data).then(res => res.data),
  delete: (id: Id) =>
    api.delete<DeletedResponse>(`/admin_zonas/zonas/${id}`).then(res => res.data),
}
