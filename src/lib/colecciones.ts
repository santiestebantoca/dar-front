/** Utilidades de filtrado y ordenamiento local para listas pequeñas de pantalla. */

export type CriteriosFiltro = Record<string, string | number | boolean | null | undefined>

const normalizarTexto = (valor: unknown) =>
  valor === undefined || valor === null ? '' : String(valor).toUpperCase()

const campoDe = <T extends object>(item: T, campo: string): unknown =>
  (item as Record<string, unknown>)[campo]

/** Aplica filtros de igualdad/contiene sin distinguir mayúsculas (como el store legacy). */
export function filtrarPorCampos<T extends object>(
  items: T[],
  filtros: CriteriosFiltro,
): T[] {
  const activos = Object.entries(filtros).filter(([, valor]) => valor !== undefined)
  if (!activos.length) return items
  return items.filter(item => activos.every(([campo, valor]) => {
    const actual = campoDe(item, campo)
    if (valor === null) return actual === null
    if (typeof valor === 'boolean') return Boolean(actual) === valor
    if (typeof valor === 'number') return actual === valor
    if (typeof valor === 'string') {
      return normalizarTexto(actual).includes(valor.toUpperCase())
    }
    return true
  }))
}

/** Ordena por un campo, con números/booleanos explícitos y texto localizado. */
export function ordenarPorCampo<T extends object>(
  items: T[],
  field: string | null | undefined,
  direction: 'asc' | 'desc' | null | undefined,
): T[] {
  if (!field || !direction) return items
  const factor = direction === 'desc' ? -1 : 1
  return [...items].sort((a, b) => {
    const va = campoDe(a, field)
    const vb = campoDe(b, field)
    if (va === vb) return 0
    if (va === null || va === undefined) return 1
    if (vb === null || vb === undefined) return -1
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor
    if (typeof va === 'boolean' && typeof vb === 'boolean') {
      return (Number(va) - Number(vb)) * factor
    }
    return String(va).localeCompare(String(vb)) * factor
  })
}

/** Devuelve las opciones únicas (`{ value, label }`) de un campo, ordenadas. */
export function opcionesUnicas<T extends object>(
  items: T[],
  campo: string,
): { value: string | number | boolean | null; label: string | number | boolean | null }[] {
  const mapa = new Map<string, string | number | boolean | null>()
  items.forEach((item) => {
    const valor = campoDe(item, campo)
    if (valor === undefined) return
    const clave = `${typeof valor}:${String(valor)}`
    if (!mapa.has(clave)) mapa.set(clave, valor as string | number | boolean | null)
  })
  return [...mapa.values()]
    .sort((a, b) => normalizarTexto(a).localeCompare(normalizarTexto(b)))
    .map(value => ({ value, label: value }))
}
