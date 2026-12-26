import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Estado de interfaz genuinamente compartido entre vistas del despachador:
 * filtro de grupos de destinatarios y arrastre en curso.
 * No guarda datos de servidor.
 */
export const useDespachadorUi = defineStore('despachador-ui', () => {
  const grupos = ref<string[]>([])
  const dragstart = ref(false)
  return { grupos, dragstart }
})
