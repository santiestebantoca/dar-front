<!-- 
  form.destinatario defines the login type for UI, the route for forward navigation
  and the login method for the backend 
 -->
<script setup lang="ts">
import AppInfo from '@/views/app/AppInfo.vue'
import Descargar from './Descargar.vue'
import Contactos from './Contactos.vue'
import BotonEnvio from '@/components/commons/BotonEnvio.vue'
import { useLogin } from '@/stores/auth'
import type { AuthUser, LoginCredentials } from '@/types/models'
import UIcon from '@/components/commons/unplugin-icons/UIcon.vue'
import { useStorage } from '@vueuse/core'
import { ref, computed, watch, inject, type ComputedRef } from 'vue'

const props = defineProps<{
  index: () => void
  buzon: () => void
  unauthorized: () => void
}>()

const mobile = inject<ComputedRef<boolean>>('app:mobile', computed(() => false))
const { mutateAsync: iniciarSesion, asyncStatus } = useLogin()
const sending = computed(() => asyncStatus.value === 'loading')
const errors = ref<Record<string, string>>({})
const alert = ref(0)
const type = ref<'password' | 'text'>('password')
const descargar = ref(false)
const contactos = ref(false)
const info = ref(false)
const destinatario = useStorage('dar_views_auth_login_type', false)
const formDefault: LoginCredentials = {
  username: null,
  password: null,
  destinatario: Boolean(destinatario.value)
}
const form = ref<LoginCredentials>({ ...formDefault })
const destinatarioModel = computed({
  get: () => Boolean(form.value.destinatario),
  set: (val: boolean) => { form.value.destinatario = Boolean(val) }
})
watch(() => form.value.destinatario, val => {
  form.value.username = null
  form.value.password = null
  destinatario.value = Boolean(val)
  alert.value = 0
})
const icon = computed(() => type.value === 'password' ? 'lucide-eye' : 'lucide-eye-off')
const placeholder = computed(() => ({
  username: form.value.destinatario ? 'Teléfono' : 'Usuario',
  password: form.value.destinatario ? 'Pin' : 'Contraseña'
}))
const validate = () => {
  errors.value = {}
  if (!form.value.username) errors.value.username = 'Valor requerido'
  if (!form.value.password) errors.value.password = 'Valor requerido'
  return !Object.keys(errors.value).length
}
const submit = async () => {
  if (sending.value || !validate()) return
  alert.value = 0
  try {
    const res = await iniciarSesion(form.value)
    process(res)
  } catch {
    alert.value = 5000
  }
}
const process = (res: AuthUser | null) => {
  if (res) {
    if (res.destinatario && (!res.activo || !res.clave))
      props.unauthorized()
    else {
      if (form.value.destinatario) props.buzon()
      else props.index()
    }
  }
  else alert.value = 5000
}
const toggleType = () => type.value = type.value === 'password' ? 'text' : 'password'
</script>

<template>
  <div class="grid" :class="{ mobile, large: !mobile }">
    <div class="content-left bg--info">
      <h5 class="text-primary-emphasis fw-semibold">Inicio de sesión</h5>
      <div class="form-box">
        <BForm @submit.prevent="submit">
          <BFormCheckbox v-model="destinatarioModel" switch class="mb-3">
            Buzón del destinatario
          </BFormCheckbox>
          <BAlert v-model="alert" variant="danger" class="mb-3 small">
            Credenciales no válidas.
          </BAlert>
          <div class="position-relative mb-3">
            <ILucideUser class="p-icon" />
            <BFormInput v-model="form.username" name="username" :placeholder="placeholder.username"
              :state="errors.username ? false : undefined" autocomplete="username" />
            <div class="invalid-feedback d-block" v-text="errors.username" />
          </div>
          <div class="position-relative mb-3">
            <ILucideLock class="p-icon" />
            <BFormInput v-model="form.password" :type="type" name="password" :placeholder="placeholder.password"
              :state="errors.password ? false : undefined" autocomplete="current-password" />
            <div class="invalid-feedback d-block" v-text="errors.password" />
            <div class="position-absolute top-0 end-0" @click.stop="toggleType">
              <UIcon :name="icon" style="font-size: 1.1rem; margin: 10px" />
            </div>
          </div>
          <div class="mt-4">
            <BotonEnvio type="submit" variant="primary" :loading="sending" texto-cargando="Autenticando..."
              class="w-100 lh-lg">
              Iniciar sesión
            </BotonEnvio>
          </div>
        </BForm>
      </div>
      <div class="p-3"></div>
    </div>
    <div class="content-right bg--warning">
      <img src="@/assets/images/dar.png" alt="DAR icon" width="200" />
      <h4 class="mt-4 text-primary-emphasis">DESPACHADOR AUTOMÁTICO DE REPORTES</h4>
    </div>
    <div class="content-bottom hstack gap-3 justify-content-center bg-light-2 rounded-top-3">
      <BButton variant="link" class="link-secondary" @click="descargar = true">
        <UIcon name="lucide-download" />
        <span v-if="!mobile" class="ms-1">Descargar</span>
      </BButton>
      <BButton variant="link" class="link-secondary" @click="contactos = true">
        <UIcon name="lucide-contact" />
        <span v-if="!mobile" class="ms-1">Contactos</span>
      </BButton>
      <BButton variant="link" class="link-danger" @click="info = true">
        <UIcon name="lucide-triangle-alert" />
        <span v-if="!mobile" class="ms-1">Información</span>
      </BButton>
      <Descargar v-model="descargar" />
      <Contactos v-model="contactos" />
      <AppInfo v-model="info" />
    </div>
  </div>
</template>

<style scoped>
.mobile {
  --grid-template-columns: 1fr;
  --content-right-display: none;
  --content-left-max-height: 400px;
  --content-bottom-grid-column: 1/2;
}

.large {
  --grid-template-columns: 1fr 1fr;
  --content-right-display: block;
  --content-left-max-height: 400px;
  --content-bottom-grid-column: 1/3;
}

.info:hover {
  background-color: rgba(var(--bs-warning-rgb), .6);
}

.grid {
  max-width: 700px;
  margin: 0 auto;
  min-height: inherit;
  display: grid;
  align-items: center;
  grid-template-columns: var(--grid-template-columns);
  grid-template-rows: 1fr 72px;
  gap: 0 3em;
}

.content-left {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  max-height: var(--content-left-max-height);
}

.content-right {
  display: var(--content-right-display);
}

.content-bottom {
  grid-column: var(--content-bottom-grid-column);
  text-align: center;
}

[name] {
  padding-left: 38px;
}

.p-icon {
  position: absolute;
  top: 9px;
  left: 10px;
  font-size: 20px;
}
</style>
