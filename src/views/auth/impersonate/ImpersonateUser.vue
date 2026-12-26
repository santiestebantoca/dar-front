<script setup lang="ts">
import { useAuthQuery, useImpersonate } from '@/stores/auth'
import type { AuthUserDestinatario, AuthUserSistema } from '@/types/models'
import { useTeleportTarget } from '@/use/useTeleportTarget'
import BotonEnvio from '@/components/commons/BotonEnvio.vue'
import { computed, inject, type ComputedRef } from 'vue'

const { authUser } = useAuthQuery()
const { mutate: impersonar, asyncStatus } = useImpersonate()
const mobile = inject<ComputedRef<boolean>>('app:mobile', computed(() => false))
const target = useTeleportTarget('#app-footer-content')
const user = computed(() => authUser.value)
const sistema = computed<AuthUserSistema | null>(() => {
  const value = user.value
  return value && 'username' in value ? value : null
})
const destinatario = computed<AuthUserDestinatario | null>(() => {
  const value = user.value
  return value && 'telefono' in value ? value : null
})
const puedePersonificar = computed(() => Boolean(sistema.value?.can_impersonate))
const impersonando = computed(() => Boolean(sistema.value?.is_impersonating))
const loading = computed(() => asyncStatus.value === 'loading')
const items = computed(() => {
  if (!user.value) return []
  return [
    { label: 'Id', value: user.value.id },
    { label: 'Nombre', value: user.value.name },
    { label: 'Nombre de usuario', value: sistema.value?.username },
    { label: 'Correo', value: sistema.value?.email ?? destinatario.value?.correo ?? '' },
    { label: 'Grupos', value: sistema.value ? Object.values(sistema.value.user_groups).join(', ') : '' },
  ]
})
const impersonate = () => {
  if (!loading.value) impersonar(0)
}
</script>

<template>
  <p class="fw-semibold">
    Usuario actual
    <span v-if="!puedePersonificar" class="text-danger">(no puede personificar)</span>
  </p>
  <ul class="list-group">
    <li v-for="{ label, value } in items" :key="label" class="list-group-item">
      <label v-text="label" />
      <div v-text="value" />
    </li>
  </ul>
  <template v-if="impersonando">
    <template v-if="mobile">
      <Teleport v-if="target" to="#app-footer-content">
        <div class="bg-light hstack justify-content-center">
          <BotonEnvio variant="primary" :loading="loading" texto-cargando="Cambiando usuario..."
            @click="impersonate">
            <ILucideCornerDownLeft />
            <span class="ms-2">Usuario anterior</span>
          </BotonEnvio>
        </div>
      </Teleport>
    </template>
    <template v-else>
      <div class="mt-4">
        <BotonEnvio variant="primary" :loading="loading" texto-cargando="Cambiando usuario..."
          @click="impersonate">
          <ILucideCornerDownLeft />
          <span class="ms-2">Usuario anterior</span>
        </BotonEnvio>
      </div>
    </template>
  </template>
</template>

<style scoped>
label {
  color: var(--bs-gray);
  font-size: .875em;
}
</style>
