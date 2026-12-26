import { api } from './client'
import type {
  AdminDestinatarioDetalleResponse,
  AdminDestinatariosListaResponse,
  AdminDestinatariosParams,
  CreatedResponse,
  DeletedResponse,
  Id,
  UpdatedResponse,
} from '@/types/api'
import type {
  AdminDestinatarioAreaPayload,
  AdminDestinatarioCreate,
  AdminDestinatarioGrupoPayload,
  AdminDestinatarioSmsgrupoPayload,
  AdminDestinatarioUpdate,
} from '@/types/models'

export const adminDestinatariosApi = {
  getAll: (params: AdminDestinatariosParams = {}) =>
    api.get<AdminDestinatariosListaResponse>('/admin_destinatario/destinatarios', { params }).then(res => res.data),
  getById: (id: Id) =>
    api.get<AdminDestinatarioDetalleResponse>(`/admin_destinatario/destinatarios/${id}`).then(res => res.data),
  create: (data: AdminDestinatarioCreate) =>
    api.post<CreatedResponse>('/admin_destinatario/destinatarios', data).then(res => res.data),
  update: (id: Id, data: AdminDestinatarioUpdate) =>
    api.put<UpdatedResponse>(`/admin_destinatario/destinatarios/${id}`, data).then(res => res.data),
  delete: (id: Id) =>
    api.delete<DeletedResponse>(`/admin_destinatario/destinatarios/${id}`).then(res => res.data),
  addArea: (data: AdminDestinatarioAreaPayload) =>
    api.post<CreatedResponse>('/admin_destinatario/areas', data).then(res => res.data),
  removeArea: (data: AdminDestinatarioAreaPayload) =>
    api.delete<DeletedResponse>('/admin_destinatario/areas', { data }).then(res => res.data),
  addSmsgrupo: (data: AdminDestinatarioSmsgrupoPayload) =>
    api.post<CreatedResponse>('/admin_destinatario/smsgrupos', data).then(res => res.data),
  removeSmsgrupo: (data: AdminDestinatarioSmsgrupoPayload) =>
    api.delete<DeletedResponse>('/admin_destinatario/smsgrupos', { data }).then(res => res.data),
  addGrupo: (data: AdminDestinatarioGrupoPayload) =>
    api.post<CreatedResponse>('/admin_destinatario/grupos', data).then(res => res.data),
  removeGrupo: (data: AdminDestinatarioGrupoPayload) =>
    api.delete<DeletedResponse>('/admin_destinatario/grupos', { data }).then(res => res.data),
}
