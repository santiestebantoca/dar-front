import { api } from './client'
import type { InfoResponse } from '@/types/api'

export const infoApi = {
  getAll: () =>
    api.get<InfoResponse>('/info').then(res => res.data),
}
