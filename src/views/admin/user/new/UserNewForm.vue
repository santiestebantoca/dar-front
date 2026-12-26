<!-- Used as part of a wizard -->
<script setup>
const id = defineModel()

import FirstNameInput from '../base/inputs/UserFirstNameInput.vue'
import LastNameInput from '../base/inputs/UserLastNameInput.vue'
import UsernameInput from '../base/inputs/UserUsernameInput.vue'
import EmailInput from '../base/inputs/UserEmailInput.vue'
import { useAdminUsuarioCreate } from '@/stores/admin-users'
import { mapearErroresValidacion } from '@/lib/validacion'
import { ref } from 'vue'

const { mutateAsync: crear } = useAdminUsuarioCreate()
const sending = ref(false)
const result = ref({ errors: {} })
const form = ref({
  first_name: null,
  last_name: null,
  username: null,
  email: null,
})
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
    const res = await crear(form.value)
    id.value = res.id
  } catch (err) {
    result.value.errors = mapearErroresValidacion(err)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <form @submit.prevent class="data-form">
    <FirstNameInput v-model:error="result.errors.first_name" v-model:value="form.first_name" />
    <LastNameInput v-model:error="result.errors.last_name" v-model:value="form.last_name" />
    <UsernameInput v-model:error="result.errors.username" v-model:value="form.username" />
    <EmailInput v-model:error="result.errors.email" v-model:value="form.email" />
    <bs-btn :disabled="sending" class="mt-3" @click="submit" color="primary">
      Siguiente <ILucideChevronRight style="position: relative;left: 4px" />
    </bs-btn>
  </form>
</template>
