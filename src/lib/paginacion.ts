/** Texto estándar de paginación: `inicio-fin de total`. */
export function textoPaginacion(page: number, limit: number, total: number): string {
  if (total <= 0) return '0-0 de 0'
  const inicio = (page - 1) * limit + 1
  const fin = Math.min(page * limit, total)
  return `${inicio}-${fin} de ${total}`
}

/** Número total de páginas (mínimo 1). */
export function totalPaginas(total: number, limit: number): number {
  return Math.max(1, Math.ceil(total / limit))
}
