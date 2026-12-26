/**
 * Contratos de transporte del API de DAR: parámetros de consulta, envoltorios
 * de listado y respuestas que devuelven los endpoints.
 *
 * Los modelos de dominio viven en `models.ts` y las primitivas en `backend.ts`.
 * Fuente: controladores de `D:\proyectos\web2py\applications\dar`.
 */

import type { Id } from './backend'
import type {
  AdminDestinatarioDetalle,
  AdminDestinatarioListaItem,
  AdminUsuarioDetalle,
  AdminUsuarioListaItem,
  AdminZonaDetalle,
  AdminZonaListaItem,
  ApkInfo,
  AreaAdministrada,
  AuthGroup,
  AuthUser,
  BuzonAsignaciones,
  BuzonPendientes,
  BuzonRaCierrePayload,
  BuzonRaCierreResponse,
  BuzonRaReporte,
  BuzonTpOpciones,
  BuzonTpReporte,
  BuzonTpReporteDetalle,
  BuzonTpReporteUpdate,
  ClaveCierre,
  DashboardDatabase,
  DashboardScripts,
  DashboardSms,
  DespachadorArea,
  DespachadorAreaDetalle,
  DespachadorAreaLog,
  DespachadorAreaUpdate,
  DespachadorDestinatario,
  DespachadorDestinatarioUpdate,
  DespachadorGrupo,
  DespachadorSmsPayload,
  Grupo,
  InfoItem,
  RaAsignacion,
  RaAsignacionCreate,
  RaCentral,
  RaDespachado,
  RaDespachadoOsUpdatePayload,
  RaDespachadoUpdatePayload,
  RaDespachoOsPayload,
  RaDespachoPayload,
  RaOrden,
  RaReporte,
  RaZona,
  Smsgrupo,
  TerritorioAdministrado,
  TpAsignacion,
  TpAsignacionCreate,
  TpDespachadoUpdatePayload,
  TpDespachoPayload,
  TpReporte,
  TpZona,
} from './models'
import type { DashboardDatabaseTabla } from './models'

export type { Id } from './backend'

/** Meta de los listados que no se paginan en servidor. */
export interface MetaListado {
  total: number
  /** Solo presente cuando el endpoint recibió `page` y `limit`. */
  page?: number
  limit?: number
  totalPages?: number
  hasNext?: boolean
  hasPrev?: boolean
}

/** Meta de los listados paginados en servidor. */
export interface MetaPaginada extends MetaListado {
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

/** Envoltorio `{ data, meta }` de los listados. */
export interface ListResponse<T> {
  data: T[]
  meta: MetaListado
}

/** Envoltorio `{ data, meta }` de los listados paginados. */
export interface PaginatedResponse<T> extends ListResponse<T> {
  meta: MetaPaginada
}

/** Parámetros comunes de paginación en servidor. */
export interface PaginacionParams {
  page?: number
  limit?: number
}

/** Parámetros comunes de búsqueda de texto. */
export interface BusquedaParams {
  search?: string
  search_in?: string[]
}

/** Errores de validación que devuelve web2py: campo -> lista de mensajes. */
export type ErroresDeValidacion = Record<string, string[]>

/** Errores ya normalizados a un mensaje por campo para formularios. */
export type ErroresFormulario = Record<string, string>

/** Cuerpo de la respuesta HTTP 422. */
export interface ValidationErrorPayload {
  errors: ErroresDeValidacion
  message?: string
}

/** Cuerpo de los errores HTTP JSON del backend. */
export interface ApiErrorPayload {
  message: string
}

/** Respuesta HTTP 201 de un alta. */
export interface CreatedResponse {
  id: number
}

/** Respuesta HTTP 200 de una actualización. */
export interface UpdatedResponse {
  updated: number
}

/** Respuesta HTTP 200 de una eliminación. */
export interface DeletedResponse {
  deleted: number
}

// ---------------------------------------------------------------------------
// Autenticación
// ---------------------------------------------------------------------------

export interface AuthUsersParams {
  name?: string
}

export type AuthLoginResponse = AuthUser | null
export type AuthUsersResponse = ListResponse<UsuarioOpcion>

/** Opción de usuario que devuelve `GET /auth/users`. */
export interface UsuarioOpcion {
  id: number
  name: string
  username: string | null
}

// ---------------------------------------------------------------------------
// Catálogos administrativos
// ---------------------------------------------------------------------------

export type AreasAdministradasResponse = ListResponse<AreaAdministrada>
export type TerritoriosAdministradosResponse = ListResponse<TerritorioAdministrado>
export type AdminGruposResponse = ListResponse<Grupo>
export type AdminSmsgruposResponse = ListResponse<Smsgrupo>
export type AdminAuthgroupsResponse = ListResponse<AuthGroup>

// ---------------------------------------------------------------------------
// Administración de usuarios
// ---------------------------------------------------------------------------

export interface AdminUsuariosParams extends PaginacionParams {
  name?: string
  no_area?: boolean
  area?: Id
  territorio?: Id
  blocked?: boolean
  group?: Id
}

export type AdminUsuariosListaResponse = PaginatedResponse<AdminUsuarioListaItem>
export type AdminUsuarioDetalleResponse = AdminUsuarioDetalle

// ---------------------------------------------------------------------------
// Administración de destinatarios
// ---------------------------------------------------------------------------

export interface AdminDestinatariosParams extends PaginacionParams {
  nombre?: string
  clave?: string
  pin?: string | number
  telefono?: string | number
  no_activo?: boolean
  no_area?: boolean
  area?: Id
  territorio?: Id
  smsgrupo?: Id
  grupo?: Id
}

export type AdminDestinatariosListaResponse = PaginatedResponse<AdminDestinatarioListaItem>
export type AdminDestinatarioDetalleResponse = AdminDestinatarioDetalle

// ---------------------------------------------------------------------------
// Administración de zonas
// ---------------------------------------------------------------------------

export interface AdminZonasParams extends PaginacionParams {
  nombre?: string
  descripcion?: string
  area?: Id
  territorio?: Id
}

export type AdminZonasListaResponse = PaginatedResponse<AdminZonaListaItem>
export type AdminZonaDetalleResponse = AdminZonaDetalle

// ---------------------------------------------------------------------------
// Buzón
// ---------------------------------------------------------------------------

export type BuzonClavesResponse = ListResponse<ClaveCierre>

export interface BuzonPendingParams {
  atelefono?: string | number
}

export type BuzonPendingResponse = BuzonPendientes

export interface BuzonAsignacionesParams {
  destinatario_id?: Id
}

export type BuzonAsignacionesResponse = BuzonAsignaciones

export interface BuzonRaReportesParams extends PaginacionParams {
  atelefono?: string | number
}

export type BuzonRaReportesResponse = ListResponse<BuzonRaReporte>
export type BuzonRaCierreRequest = BuzonRaCierrePayload
export type BuzonRaCierreResp = BuzonRaCierreResponse

export interface BuzonTpReportesParams extends PaginacionParams {
  atelefono?: string | number
}

export type BuzonTpReportesResponse = ListResponse<BuzonTpReporte>
export type BuzonTpReporteResponse = BuzonTpReporteDetalle
export type BuzonTpOpcionesResponse = BuzonTpOpciones
export type BuzonTpReporteUpdateRequest = BuzonTpReporteUpdate

// ---------------------------------------------------------------------------
// Despachador
// ---------------------------------------------------------------------------

export type DespachadorAreasResponse = ListResponse<DespachadorArea>
export type DespachadorAreaDetalleResponse = ListResponse<DespachadorAreaDetalle>
export type DespachadorAreasLogResponse = ListResponse<DespachadorAreaLog>
export type DespachadorGruposResponse = ListResponse<DespachadorGrupo>
export type DespachadorAreaUpdateRequest = DespachadorAreaUpdate

export interface DespachadorDestinatariosParams {
  area_id?: Id
}

export type DespachadorDestinatariosResponse = ListResponse<DespachadorDestinatario>
export type DespachadorDestinatarioUpdateRequest = DespachadorDestinatarioUpdate
export type DespachadorSmsRequest = DespachadorSmsPayload

// ---------------------------------------------------------------------------
// Red de Abonado (RA)
// ---------------------------------------------------------------------------

export interface RaAreaParams {
  area_id?: Id
}

export type RaZonasResponse = ListResponse<RaZona>
export type RaCentralesResponse = ListResponse<RaCentral>
export type RaAsignacionesResponse = ListResponse<RaAsignacion>
export type RaAsignacionCreateRequest = RaAsignacionCreate

export interface RaReportesParams extends PaginacionParams {
  area_id?: Id
  search_field?: string
  search_op?: string
  search_value?: string | number
  dispatched?: 0 | 1 | boolean
  order?: string
  direction?: 'asc' | 'desc'
}

export type RaReportesResponse = PaginatedResponse<RaReporte>

export interface RaDespachadoParams {
  folio: Id
  iddt: Id
  grupo?: string | null
}

export type RaDespachadoResponse = RaDespachado[]
export type RaDespachadoUpdateRequest = RaDespachadoUpdatePayload
export type RaDespachadoCreateRequest = RaDespachoPayload

export interface RaOrdenesParams {
  area_id?: Id
  search_field?: string
  search_op?: string
  search_value?: string | number
  dispatched?: 0 | 1 | boolean
  order?: string
  direction?: 'asc' | 'desc'
}

export type RaOrdenesResponse = ListResponse<RaOrden>

export interface RaDespachadoOsParams {
  idorden: Id
  idregion: Id
}

export type RaDespachadoOsResponse = RaDespachado[]
export type RaDespachadoOsUpdateRequest = RaDespachadoOsUpdatePayload
export type RaDespachadoOsCreateRequest = RaDespachoOsPayload

// ---------------------------------------------------------------------------
// Telefonía Pública (TP)
// ---------------------------------------------------------------------------

export type TpZonasResponse = ListResponse<TpZona>
export type TpAsignacionesResponse = ListResponse<TpAsignacion>
export type TpAsignacionCreateRequest = TpAsignacionCreate

export interface TpReportesParams extends PaginacionParams {
  area_id?: Id
  search_field?: string
  search_value?: string | number
  dispatched?: 0 | 1 | boolean
  order?: string
  direction?: 'asc' | 'desc'
}

export type TpReportesResponse = PaginatedResponse<TpReporte>

export interface TpDespachadoParams {
  averia_id: Id
}

export type TpDespachadoResponse = RaDespachado[]
export type TpDespachadoUpdateRequest = TpDespachadoUpdatePayload
export type TpDespachadoCreateRequest = TpDespachoPayload

// ---------------------------------------------------------------------------
// Dashboard, info y apk
// ---------------------------------------------------------------------------

export type DashboardDatabaseResponse = DashboardDatabase
export type DashboardDatabaseDeleteRequest = DashboardDatabaseTabla

export interface DashboardScriptsParams {
  periodo?: number | string
}

export type DashboardScriptsResponse = DashboardScripts

export interface DashboardSmsParams {
  periodo?: number | string
}

export type DashboardSmsResponse = DashboardSms

export type InfoResponse = ListResponse<InfoItem>
export type ApkResponse = ApkInfo
