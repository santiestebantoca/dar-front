import { api } from './client'
import type {
  DespachadorAreaDetalleResponse,
  DespachadorAreaUpdateRequest,
  DespachadorAreasLogResponse,
  DespachadorAreasResponse,
  DespachadorDestinatarioUpdateRequest,
  DespachadorDestinatariosParams,
  DespachadorDestinatariosResponse,
  DespachadorGruposResponse,
  DespachadorSmsRequest,
  Id,
  UpdatedResponse,
} from '@/types/api'

export const despachadorApi = {
  getAreas: () =>
    api.get<DespachadorAreasResponse>('/despachador/areas').then(res => res.data),
  getAreaById: (id: Id) =>
    api.get<DespachadorAreaDetalleResponse>(`/despachador/areas/${id}`).then(res => res.data),
  getAreaLog: (areaId: Id) =>
    api.get<DespachadorAreasLogResponse>(`/despachador/area_automatico_log/${areaId}`).then(res => res.data),
  updateArea: (id: Id, data: DespachadorAreaUpdateRequest) =>
    api.put<UpdatedResponse>(`/despachador/areas/${id}`, data).then(res => res.data),
  getGrupos: () =>
    api.get<DespachadorGruposResponse>('/despachador/grupos').then(res => res.data),
  getDestinatarios: (params: DespachadorDestinatariosParams = {}) =>
    api.get<DespachadorDestinatariosResponse>('/despachador/destinatarios', { params }).then(res => res.data),
  updateDestinatario: (id: Id, data: DespachadorDestinatarioUpdateRequest) =>
    api.put<UpdatedResponse>(`/despachador/destinatarios/${id}`, data).then(res => res.data),
  enviarSms: (data: DespachadorSmsRequest) =>
    api.post<string | number>('/despachador/sms', data).then(res => res.data),
}
