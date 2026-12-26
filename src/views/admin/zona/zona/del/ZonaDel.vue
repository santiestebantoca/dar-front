<script setup>
const props = defineProps({ back: Function, cancel: Function })

import { useNotificaciones } from '@/composables/useNotificaciones'
import { useAdminZonaDelete } from '@/stores/admin-zonas'
import { ref, computed, inject } from 'vue'

const detalle = inject('admin-zonas:detalle')
const { mutateAsync: eliminar } = useAdminZonaDelete()
const { exito } = useNotificaciones()
const model = ref(true)
const deleted = ref(false)
const zona = computed(() => detalle.zona.value ?? {})
const submit = async () => {
  await eliminar(zona.value.id)
  exito('Registro eliminado.')
  deleted.value = true
  model.value = false
}
const backIf = () => {
  if (deleted.value) props.back()
  else props.cancel()
}
</script>

<template>
  <bs-dialog v-model="model" @hidden="backIf" fullSmDown>
    <bs-dialog-header label="Eliminar registro" />
    <bs-dialog-body>
      <p>
        Va a eliminar la zona
        <span class="fw-semibold" v-text="zona.nombre" />.
        Se perderán todos los datos asociados a esta.
      </p>
      <br>
      <bs-btn type="submit" color="primary" label="Eliminar" @click="submit" />
    </bs-dialog-body>
  </bs-dialog>
</template>