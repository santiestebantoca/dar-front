/**
 * Modelos de dominio del frontend: DTO de detalle, filas de negocio y payloads
 * de creación/actualización de los controladores de DAR.
 *
 * - Las primitivas de tablas/vistas están en `backend.ts`.
 * - Los parámetros y envoltorios del API están en `api.ts`.
 */

import type { FechaHora, Id } from './backend'

// ---------------------------------------------------------------------------
// Autenticación
// ---------------------------------------------------------------------------

export interface LoginCredentials {
  username: string | null
  password: string | null
  destinatario: boolean
}

/** Usuario del sistema devuelto por `auth.user()` (auth_user). */
export interface AuthUserSistema {
  id: number
  name: string
  username: string
  email: string | null
  despachador: boolean
  admin: boolean
  admin_territorial: boolean
  /** `auth.user_groups`: id/nombre del grupo -> nombre del rol. */
  user_groups: Record<string, string>
  is_impersonating: boolean
  can_impersonate: boolean
  destinatario?: false
}

/** Destinatario (buzón) devuelto por `auth.user()`. */
export interface AuthUserDestinatario {
  id: number
  name: string
  telefono: string | number
  correo: string | null
  activo: boolean
  clave: string
  destinatario: true
}

export type AuthUser = AuthUserSistema | AuthUserDestinatario

// ---------------------------------------------------------------------------
// Catálogos administrativos y filas base
// ---------------------------------------------------------------------------

export interface AreaAdministrada {
  id: number
  nombre: string
  territorio_id: number
}

export interface TerritorioAdministrado {
  id: number
  nombre: string
}

export interface Grupo {
  id: number
  nombre: string
  descripcion: string | null
}

export interface Smsgrupo {
  id: number
  nombre: string
  descripcion: string | null
}

export interface AuthGroup {
  id: number
  role: string
  description: string | null
}

/** Fila completa de `area` (se usa dentro de detalles). */
export interface Area {
  id: number
  nombre: string
  clave: string
  descripcion: string | null
  territorio_id: number
  automatico: boolean
  sigetp_ct_id: number | null
  sigetp_ct_nombre: string | null
}

/** A?rea expandida en el detalle de zona: añade el nombre del territorio. */
export interface AreaConTerritorio extends Area {
  territorio: string
}

export interface AdminCatalogos {
  areas: AreaAdministrada[]
  territorios: TerritorioAdministrado[]
  grupos: Grupo[]
  smsgrupos: Smsgrupo[]
  authgroups: AuthGroup[]
}

// ---------------------------------------------------------------------------
// Administración de usuarios
// ---------------------------------------------------------------------------

/** Fila de `GET /admin_user/user`. */
export interface AdminUsuarioListaItem {
  id: number
  name: string
  registration_key: string | null
}

/** Fila ya adaptada para la tabla (bloqueado derivado de registration_key). */
export interface AdminUsuarioFila {
  id: number
  name: string
  blocked: boolean
}

/** `GET /admin_user/user/:id`. */
export interface AdminUsuarioDetalle {
  id: number
  first_name: string | null
  last_name: string | null
  username: string | null
  email: string | null
  registration_key: string | null
  modified_by: string | null
  modified_on: FechaHora | null
  areas: Area[]
  grupos: Grupo[]
  deletable: boolean
}

/** Detalle con campos derivados que consumen las vistas. */
export interface AdminUsuarioVista extends AdminUsuarioDetalle {
  name: string
  blocked: boolean
  created_by?: string | number | null
  created_on?: FechaHora | null
}

export interface AdminUsuarioCreate {
  first_name: string | null
  last_name: string | null
  username: string | null
  email: string | null
}

export interface AdminUsuarioUpdate {
  first_name?: string | null
  last_name?: string | null
  username?: string | null
  email?: string | null
  registration_key?: string | null
}

export interface AdminUsuarioGrupoPayload {
  usuario_id: number
  grupo_id: number
}

export interface AdminUsuarioAreaPayload {
  usuario_id: number
  area_id: number
}

// ---------------------------------------------------------------------------
// Administración de destinatarios
// ---------------------------------------------------------------------------

/** Fila de `GET /admin_destinatario/destinatarios`. */
export interface AdminDestinatarioListaItem {
  id: number
  nombre: string
  activo: boolean
}

/** `GET /admin_destinatario/destinatarios/:id`. */
export interface AdminDestinatarioDetalle {
  id: number
  nombre: string
  apellidos: string
  telefono: string | number
  correo: string | null
  pin: string | number
  activo: boolean
  clave_reparador: string | null
  modified_on: FechaHora | null
  modified_by: string | null
  smsgrupos: Smsgrupo[]
  grupos: Grupo[]
  areas: Area[]
  deletable: boolean
}

export interface AdminDestinatarioVista extends AdminDestinatarioDetalle {
  name: string
  created_by?: string | number | null
  created_on?: FechaHora | null
}

export interface AdminDestinatarioCreate {
  nombre: string | null
  apellidos: string | null
  telefono: string | number | null
  correo?: string | null
  pin?: string | number | null
  clave_reparador?: string | null
}

export interface AdminDestinatarioUpdate {
  nombre?: string | null
  apellidos?: string | null
  telefono?: string | number | null
  correo?: string | null
  pin?: string | number | null
  clave_reparador?: string | null
  activo?: boolean | null
}

export interface AdminDestinatarioAreaPayload {
  destinatario_id: number
  area_id: number
}

export interface AdminDestinatarioSmsgrupoPayload {
  destinatario_id: number
  smsgrupo_id: number
}

export interface AdminDestinatarioGrupoPayload {
  destinatario_id: number
  grupo_id: number
}

// ---------------------------------------------------------------------------
// Administración de zonas
// ---------------------------------------------------------------------------

/** Fila de `GET /admin_zonas/zonas`. */
export interface AdminZonaListaItem {
  id: number
  nombre: string
  descripcion: string | null
}

/** `GET /admin_zonas/zonas/:id`. */
export interface AdminZonaDetalle {
  id: number
  nombre: string
  descripcion: string | null
  area_id: number
  is_active: boolean | null
  created_on: FechaHora | null
  created_by: number | string | null
  modified_on: FechaHora | null
  modified_by: string | null
  area: AreaConTerritorio | null
}

export interface AdminZonaCreate {
  area_id: number | null
  nombre: string | null
  descripcion: string | null
}

export interface AdminZonaUpdate {
  nombre?: string | null
  descripcion?: string | null
}

// ---------------------------------------------------------------------------
// Buzón
// ---------------------------------------------------------------------------

/** Fila de `GET /buzon/claves`. */
export interface ClaveCierre {
  id: number
  clave: string
  tipo_clave: string
  descripcion: string | null
}

/** Clave adaptada al widget de selección de cierre. */
export interface ClaveCierreVista {
  id: number
  clave: string
  tipo: string
  caption: string
  search: string
  history?: boolean
}

/** `GET /buzon/pending`. */
export interface BuzonPendientes {
  ra: number
  tp: number
}

/** `GET /buzon/asignaciones` (RA). */
export interface BuzonAsignacionRa {
  territorio: string
  area: string
  zona: string
  central: string
}

/** `GET /buzon/asignaciones` (TP). */
export interface BuzonAsignacionTp {
  territorio: string
  area: string
  zona: string
}

export interface BuzonAsignaciones {
  ra: BuzonAsignacionRa[]
  tp: BuzonAsignacionTp[]
}

/** Fila de `GET /buzon_ra/reportes`. */
export interface BuzonRaReporte {
  id?: number
  folio: number
  telefono: string | number | null
  nombre: string | null
  direccion: string | null
  cl: string | null
  cableP: string | null
  parP: string | null
  terminalP: string | null
  direcciontP: string | null
  cableS: string | null
  parS: string | null
  terminalS: string | null
  direcciontS: string | null
  inicio: string | null
  fin: string | null
  problema: string | null
  prueba: string | null
  grupo: string | null
  demorat: string | number | null
  observacion: string | null
  telfloca: string | null
}

export interface BuzonRaCierrePayload {
  folio: Id
  clave_cierre: string | null
}

export interface BuzonRaCierreResponse {
  accepted: boolean
  message: string
}

/** Fila de `GET /buzon_tp/reportes`. */
export interface BuzonTpReporte {
  id: number
  identificativo: string | null
  numero_telefonico: string | number | null
  modelo: string | null
  categoria: string | null
  cerradura: string | null
  codigos_de_alarma: string | null
  estados_pendientes: string | null
  tiempo: number | null
  direccion: string | null
  soporte: string | null
  fecha_averia_sigetp: FechaHora | null
}

/** Respuesta de `GET /buzon_tp/reporte/:id` (API externa SIGETP). */
export type BuzonTpReporteDetalle = Record<string, unknown>

/** Opción de los widgets de cierre/operaciones TP. */
export interface BuzonTpOpcion {
  value: string | number | boolean | null
  display_name: string
  [key: string]: unknown
}

/** `GET /buzon_tp/options/:id`. */
export interface BuzonTpOpciones {
  estados?: BuzonTpOpcion[]
  mantenimiento?: BuzonTpOpcion[]
  piezas_pendientes?: BuzonTpOpcion[]
  piezas_cierre?: BuzonTpOpcion[]
  piezas_mtto?: BuzonTpOpcion[]
}

export interface BuzonTpReporteUpdate {
  estados?: (string | number | boolean | null)[]
  piezas_pendientes?: (string | number | boolean | null)[]
  cierre?: string
  mantenimiento?: string | null
  piezas_cierre?: (string | number | boolean | null)[]
  piezas_mtto?: (string | number | boolean | null)[]
}

// ---------------------------------------------------------------------------
// Despachador
// ---------------------------------------------------------------------------

/** Fila de `GET /despachador/areas`. */
export interface DespachadorArea {
  id: number
  nombre: string
  automatico: boolean
  territorio_id: number
  territorio_nombre: string
  territorio_orden: number | null
}

/** Fila de `GET /despachador/areas/:id` (vista area_usuario). */
export interface DespachadorAreaDetalle extends DespachadorArea {
  usuario_id: number
}

/** Fila de `GET /despachador/area_automatico_log/:id`. */
export interface DespachadorAreaLog {
  id: number
  fecha: FechaHora
  automatico: boolean | string
  user_id: number
  area_id: number
  area: string
  username: string
  usuario: string
}

export interface DespachadorAreaUpdate {
  automatico?: boolean
}

/** Fila de `GET /despachador/grupos`. */
export interface DespachadorGrupo {
  nombre: string
  descripcion: string | null
}

/** Fila de `GET /despachador/destinatarios`. */
export interface DespachadorDestinatario {
  id: number
  nombre: string
  telefono: string | number
  activo: boolean
  grupos: string
}

export interface DespachadorDestinatarioUpdate {
  activo?: boolean
  nombre?: string
  telefono?: string | number
  correo?: string | null
  pin?: string | number | null
  clave_reparador?: string | null
}

export interface DespachadorSmsPayload {
  telefono: string | number
  message: string
}

// ---------------------------------------------------------------------------
// Red de Abonado (RA)
// ---------------------------------------------------------------------------

export interface RaZona {
  id: number
  nombre: string
  descripcion: string | null
  area_id: number
}

export interface RaCentral {
  id: number
  nombre: string
  area_id: number
  region_id: number
}

export interface RaAsignacion {
  id: number
  destinatario_id: number
  zona_id: number | null
  central_id: number | null
  region_id: number | null
  comienza: FechaHora | null
  created_by: number | string | null
}

export interface RaAsignacionCreate {
  destinatario_id: number
  zona_id?: number
  central_id?: number
  region_id?: number
}

/** Fila de `GET /ra/reportes` (vista wspendiente_central). */
export interface RaReporte {
  id?: number
  folio: number
  telefono: string | number | null
  nombre: string | null
  direccion: string | null
  cl: string | null
  cableP: string | null
  parP: string | null
  terminalP: string | null
  direcciontP: string | null
  cableS: string | null
  parS: string | null
  terminalS: string | null
  direcciontS: string | null
  inicio: string | null
  fin: string | null
  problema: string | null
  prueba: string | null
  grupo: string | null
  demorat: string | number | null
  observacion: string | null
  telfloca: string | null
  nombpta: string | null
  iddt: number | string
  zona: string | null
  clave: string | null
  tiposerv: string | null
  despachado: number | null
  equipo: string | null
  categcli: string | null
}

export interface RaDespachadoFecha {
  enfecha: FechaHora | null
  despachador: string | null
  buzon_deshabilitado: boolean | string | null
  recibo: string | null
}

/** Fila de `GET /ra/despachado` y `GET /ra/despachado_os`. */
export interface RaDespachado {
  anombre: string | null
  days: number | null
  telefono: string | number
  fechas: RaDespachadoFecha[]
}

export interface RaDespachadoVista extends RaDespachado {
  prettyAge: string | null
  buzonOff: boolean
}

export interface RaDespachoPayload {
  folio: Id
  iddt: Id
  grupo: string | null
  telefono: string | number
  nombre: string | null
}

export interface RaDespachadoUpdatePayload {
  folio: Id
  iddt: Id
  telefono: string | number
}

/** Fila de `GET /ra/ordenes` (vista wsordeneserv_central). */
export interface RaOrden {
  creado: FechaHora | null
  servicio: string | null
  orden: string | number | null
  fechasr: string | null
  fechar: string | null
  fechaor: string | null
  fechaa: string | null
  idplantas: string | number | null
  idregion: string | number
  tiposerv: string | null
  clavemov: string | null
  categcli: string | null
  oficina: string | null
  estado: string | null
  nombre: string | null
  entre: string | null
  observacion: string | null
  ruta: string | null
  cl: string | null
  wan: string | null
  lan: string | null
  puerta: string | null
  velocidad: string | null
  idorden: string | number
  Gcliente: string | null
  asociado: string | null
  nombpta: string | null
  area_id: number | string | null
  despachado: number | null
}

export interface RaDespachoOsPayload {
  idorden: Id
  idregion: Id
  telefono: string | number
  nombre: string | null
}

export interface RaDespachadoOsUpdatePayload {
  idorden: Id
  idregion: Id
  telefono: string | number
}

// ---------------------------------------------------------------------------
// Telefonía Pública (TP)
// ---------------------------------------------------------------------------

export interface TpZona {
  id: number
  nombre: string
  descripcion: string | null
  area_id: number
}

export interface TpAsignacion {
  id: number
  destinatario_id: number
  zona_id: number
  comienza: FechaHora | null
  created_by: number | string | null
}

export interface TpAsignacionCreate {
  destinatario_id: number
  zona_id: number
}

/** Fila de `GET /tp/reportes` (vista tppendiente_area). */
export interface TpReporte {
  id: number
  identificativo: string | null
  numero_telefonico: string | number | null
  modelo: string | null
  categoria: string | null
  cerradura: string | null
  codigos_de_alarma: string | null
  estados_pendientes: string | null
  tiempo: number | null
  direccion: string | null
  soporte: string | null
  fecha_averia_sigetp: FechaHora | null
  zona: string | null
  piezas: string | null
  despachado: number | null
}

export interface TpDespachoPayload {
  averia_id: Id
  telefono: string | number
  nombre: string | null
}

export interface TpDespachadoUpdatePayload {
  averia_id: Id
  telefono: string | number
}

// ---------------------------------------------------------------------------
// Dashboard, info y apk
// ---------------------------------------------------------------------------

export type DashboardDatabaseTabla = 'asignacion' | 'pendiente' | 'profile'

export interface DashboardDatabaseAsignacion {
  registros: number
  inactivos: number
}

export interface DashboardDatabasePendiente {
  registros: number
  repetidos: number
}

export interface DashboardDatabaseProfile {
  registros: number
  minfecha: string | number | null
}

export interface DashboardDatabase {
  asignacion?: DashboardDatabaseAsignacion
  pendiente?: DashboardDatabasePendiente
  profile?: DashboardDatabaseProfile
}

export interface DashboardScriptSerieItem {
  time: string | number
  promedio: number
}

export interface DashboardScripts {
  promedio: number | null
  maximo: number | null
  serie: DashboardScriptSerieItem[]
}

export interface DashboardSmsSerieItem {
  time: string | number
  cantidad: number
}

export interface DashboardSms {
  total: number
  serie: DashboardSmsSerieItem[]
}

export interface InfoItem {
  html: string | null
  texto?: string | null
}

export interface ApkInfo {
  link: string
  version: string
  descargado: number
}

// ---------------------------------------------------------------------------
// Filtros de interfaz (listas administrativas y reportes manuales)
// ---------------------------------------------------------------------------

export type OrdenDireccion = 'asc' | 'desc'
export interface OrdenObjeto {
  field: string | null
  direction: OrdenDireccion
}

export interface BusquedaCampo {
  field: string
  value: string
}

export interface PaginaLista {
  text: string
  prevDisabled: boolean
  nextDisabled: boolean
  prev: () => void
  next: () => void
  first: () => void
}
