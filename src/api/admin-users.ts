import { api } from './client'
import type {
  AdminUsuarioDetalleResponse,
  AdminUsuariosListaResponse,
  AdminUsuariosParams,
  CreatedResponse,
  DeletedResponse,
  Id,
  UpdatedResponse,
} from '@/types/api'
import type {
  AdminUsuarioAreaPayload,
  AdminUsuarioCreate,
  AdminUsuarioGrupoPayload,
  AdminUsuarioUpdate,
} from '@/types/models'

export const adminUsersApi = {
  getAll: (params: AdminUsuariosParams = {}) =>
    api.get<AdminUsuariosListaResponse>('/admin_user/user', { params }).then(res => res.data),
  getById: (id: Id) =>
    api.get<AdminUsuarioDetalleResponse>(`/admin_user/user/${id}`).then(res => res.data),
  create: (data: AdminUsuarioCreate) =>
    api.post<CreatedResponse>('/admin_user/user', data).then(res => res.data),
  update: (id: Id, data: AdminUsuarioUpdate) =>
    api.put<UpdatedResponse>(`/admin_user/user/${id}`, data).then(res => res.data),
  delete: (id: Id) =>
    api.delete<DeletedResponse>(`/admin_user/user/${id}`).then(res => res.data),
  addGrupo: (data: AdminUsuarioGrupoPayload) =>
    api.post<CreatedResponse>('/admin_user/grupos', data).then(res => res.data),
  removeGrupo: (data: AdminUsuarioGrupoPayload) =>
    api.delete<DeletedResponse>('/admin_user/grupos', { data }).then(res => res.data),
  addArea: (data: AdminUsuarioAreaPayload) =>
    api.post<CreatedResponse>('/admin_user/areas', data).then(res => res.data),
  removeArea: (data: AdminUsuarioAreaPayload) =>
    api.delete<DeletedResponse>('/admin_user/areas', { data }).then(res => res.data),
}
