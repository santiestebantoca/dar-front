<script setup>
import { useDespachadorDestinatarios, useDespachadorDestinatarioUpdate } from '@/stores/despachador'
import DestinatarioList from './DestinatarioList.vue'
import { ref, watch, inject } from 'vue'

const area = inject('despachador:area')
const { data: destinatarios, refetch } = useDespachadorDestinatarios(() => area.value?.id)
const { mutateAsync: actualizarDestinatario } = useDespachadorDestinatarioUpdate()
const selection = ref([]) // destinatarios
const selectedAll = ref(false) // SelectAll input value
watch(selectedAll, to => {
  selection.value = to
    ? destinatarios.value.map(d => ({ telefono: d.telefono, nombre: d.nombre, id: d.id }))
    : []
})
const activate = async active => {
  try {
    await Promise.all(
      selection.value.map(({ id }) => actualizarDestinatario({ id, data: { activo: active } }))
    )
    await refetch()
  } catch {
    // El error lo notifica el interceptor global.
  }
}
</script>

<template>
  <div class="px-1">
    <div class="position-sticky top-0 hstack gap-3 ps-2 text-bg-secondary small fw-semibold z-1">
      <input type="checkbox" v-model="selectedAll">
      <span class="p-1" type="button" @click.prevent="activate(true)">Activar</span>
      <span class="p-1" type="button" @click.prevent="activate(false)">Desactivar</span>
    </div>
    <!-- <GrupoSelectMultiple v-model="grupos" /> -->
    <DestinatarioList v-model="selection" draggable />
  </div>
</template>