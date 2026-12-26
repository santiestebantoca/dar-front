import { isValidationError } from '@/api/client'
import type { ErroresFormulario } from '@/types/api'

/**
 * Extrae los errores 422 como un mapa campo -> primer mensaje legible.
 * Los campos que no son de validación no se inventan.
 */
export function mapearErroresValidacion(err: unknown): ErroresFormulario {
  if (!isValidationError(err)) return {}
  const resultado: ErroresFormulario = {}
  Object.entries(err.errors ?? {}).forEach(([campo, mensajes]) => {
    const mensaje = Array.isArray(mensajes) ? mensajes[0] : mensajes
    if (mensaje !== undefined && mensaje !== null && String(mensaje).trim() !== '') {
      resultado[campo] = String(mensaje)
    }
  })
  return resultado
}
