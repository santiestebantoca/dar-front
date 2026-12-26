<script setup>
const props = defineProps({ id: Number, back: Function })

import { useAdminUsuarioUpdate } from '@/stores/admin-users'
import { mapearErroresValidacion } from '@/lib/validacion'
import FirstNameInput from '../../base/inputs/UserFirstNameInput.vue'
import LastNameInput from '../../base/inputs/UserLastNameInput.vue'
import UsernameInput from '../../base/inputs/UserUsernameInput.vue'
import EmailInput from '../../base/inputs/UserEmailInput.vue'
import { ref, watch, inject } from 'vue'

const detalle = inject('admin-users:detalle')
const { mutateAsync: actualizar } = useAdminUsuarioUpdate()
const sending = ref(false)
const form = ref({
  first_name: null,
  last_name: null,
  username: null,
  email: null,
})
const result = ref({ errors: {} })
watch(() => detalle.usuario.value, d => {
  if (!d) return
  form.value = {
    first_name: d.first_name,
    last_name: d.last_name,
    username: d.username,
    email: d.email,
  }
}, { immediate: true })
const validate = () => {
  const errors = {}
  if (!form.value.first_name) errors.first_name = 'Este campo no puede estar vacío'
  if (!form.value.last_name) errors.last_name = 'Este campo no puede estar vacío'
  if (!form.value.username) errors.username = 'Este campo no puede estar vacío'
  if (!form.value.email) errors.email = 'Este campo no puede estar vacío'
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
      <FirstNameInput v-model:value="form.first_name" v-model:error="result.errors.first_name" />
      <LastNameInput v-model:value="form.last_name" v-model:error="result.errors.last_name" />
      <UsernameInput v-model:value="form.username" v-model:error="result.errors.username" />
      <EmailInput v-model:value="form.email" v-model:error="result.errors.email" />
      <bs-btn-save-cancel :disable="sending" @save="submit" @cancel="back" padding />
    </form>
  </div>
</template>
