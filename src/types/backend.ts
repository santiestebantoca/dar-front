/**
 * Primitivas de las filas tal como las expone el backend web2py.
 *
 * Convenciones:
 * - web2py serializa `datetime` como "YYYY-MM-DD HH:mm:ss" y `date` como
 *   "YYYY-MM-DD"; por eso las fechas son `string`.
 * - Solo los campos con `notnull=True` (y las claves primarias) son no nulos.
 *   El resto se marca `| null` porque la base de datos lo permite.
 * - Los campos `reference` se serializan como el id referenciado (number).
 */

/** Identificador que puede venir del router (string) o de la base (number). */
export type Id = number | string

/** Fecha serializada por web2py: "YYYY-MM-DD". */
export type Fecha = string

/** Fecha y hora serializada por web2py: "YYYY-MM-DD HH:mm:ss". */
export type FechaHora = string

/** Campos que `auth.signature` añade a las tablas que lo incluyen. */
export interface FirmaRow {
  is_active: boolean | null
  created_on: FechaHora | null
  created_by: number | null
  modified_on: FechaHora | null
  modified_by: number | null
}

/** Campos de auditoría disponibles en las filas y detalles. */
export interface RegistroAuditoria {
  created_on: FechaHora | null
  created_by: number | string | null
  modified_on: FechaHora | null
  modified_by: number | string | null
}

/** Fila con clave primaria numérica. */
export interface RegistroConId {
  id: number
}
