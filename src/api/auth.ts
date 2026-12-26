import { api } from './client'
import type {
  AuthLoginResponse,
  AuthUsersParams,
  AuthUsersResponse,
  Id,
} from '@/types/api'
import type { LoginCredentials } from '@/types/models'

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthLoginResponse>('/auth/login', credentials).then(res => res.data),
  logout: () =>
    api.delete<AuthLoginResponse>('/auth/login').then(res => res.data),
  getCurrentUser: () =>
    api.get<AuthLoginResponse>('/auth/login').then(res => res.data),
  impersonate: (userId: Id = 0) =>
    api.post<AuthLoginResponse>(`/auth/impersonate/${userId}`).then(res => res.data),
  getImpersonateables: (params: AuthUsersParams = {}) =>
    api.get<AuthUsersResponse>('/auth/users', { params }).then(res => res.data),
}
