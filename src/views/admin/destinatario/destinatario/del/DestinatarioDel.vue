<script setup>
const props = defineProps({ back: Function, cancel: Function })

import { useNotificaciones } from '@/composables/useNotificaciones'
import { useAdminDestinatarioDelete } from '@/stores/admin-destinatarios'
import { ref, computed, inject } from 'vue'

const detalle = inject('admin-destinatarios:detalle')
const { mutateAsync: eliminar } = useAdminDestinatarioDelete()
const { exito } = useNotificaciones()
const model = ref(true)
const deleted = ref(false)
const destinatario = computed(() => detalle.destinatario.value ?? {})
const submit = async () => {
  await eliminar(destinatario.value.id)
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
        Va a eliminar el destinatario
        <span class="fw-semibold" v-text="destinatario.name" />.
        Este destinatario se puede eliminar de forma segura.
      </p>
      <br>
      <bs-btn type="submit" color="primary" label="Eliminar" @click="submit" />
    </bs-dialog-body>
  </bs-dialog>
</template>