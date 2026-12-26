<script setup>
const props = defineProps(['id', 'back'])

import { useAdminZonaUpdate } from '@/stores/admin-zonas'
import { mapearErroresValidacion } from '@/lib/validacion'
import NombreInput from '../../base/inputs/ZonaNombreInput.vue'
import DescripcionInput from '../../base/inputs/ZonaDescripcionInput.vue'
import { ref, watch, inject } from 'vue'

const detalle = inject('admin-zonas:detalle')
const { mutateAsync: actualizar } = useAdminZonaUpdate()
const sending = ref(false)
const form = ref({
  nombre: null,
  descripcion: null,
})
const result = ref({ errors: {} })
watch(() => detalle.zona.value, d => {
  if (!d) return
  form.value = {
    nombre: d.nombre,
    descripcion: d.descripcion,
  }
}, { immediate: true })
const validate = () => {
  const errors = {}
  if (!form.value.nombre) errors.nombre = 'Este campo no puede estar vacío'
  result.value = { errors }
  return !Object.keys(errors).length
}
const submit = async () => {
  if (!validate()) return
  sending.value = true
  try {
    await actualizar({ id: props.id, data: form.value })
    props.back()
  } catch (err) {
    result.value.errors = mapearErroresValidacion(err)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="data-box">
    <div class="data-header">
      <bs-btn-back @click="back" />
      <span class="fs-5">Editar registro</span>
    </div>
    <form @submit.prevent class="data-form">
      <NombreInput v-model:value="form.nombre" v-model:error="result.errors.nombre" />
      <DescripcionInput v-model:value="form.descripcion" v-model:error="result.errors.descripcion" />
      <bs-btn :disabled="sending" label="Guardar" class="mt-3" @click="submit" color="primary" />
    </form>
  </div>
</template>
