import { api } from './client'
import type { ApkResponse } from '@/types/api'

export const apkApi = {
  get: () =>
    api.get<ApkResponse>('/apk').then(res => res.data),
}
