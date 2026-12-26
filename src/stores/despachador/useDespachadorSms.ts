import { useMutation } from '@pinia/colada'
import { despachadorApi as api } from '@/api/despachador'
import type { DespachadorSmsPayload } from '@/types/models'

export type DespachadorSmsVariables = DespachadorSmsPayload | DespachadorSmsPayload[]

export function useDespachadorSms() {
  return useMutation<string | number | (string | number)[], DespachadorSmsVariables>({
    mutation: (variables) => {
      if (Array.isArray(variables)) {
        return Promise.all(variables.map(item => api.enviarSms(item)))
      }
      return api.enviarSms(variables)
    },
  })
}
