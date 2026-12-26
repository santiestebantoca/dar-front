/** Edad legible usada por los despachos (misma salida que el helper legacy). */
export function prettyAge(n: number | null | undefined): string | null {
  if (n === null || n === undefined) return null
  if (n === 0) return 'hoy'
  if (n === 1) return 'ayer'
  if (n < 7) return `${n} días`
  if (n < 14) return '1 sem'
  if (n < 21) return '2 sem'
  if (n < 28) return '3 sem'
  if (n < 32) return '4 sem'
  if (n >= 32) return '+1 mes'
  return null
}
