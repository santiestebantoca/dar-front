<script setup lang="ts">
import { useAuthQuery } from '@/stores/auth'
import UIcon from '@/components/commons/unplugin-icons/UIcon.vue'
import { computed } from 'vue'

const { authUser } = useAuthQuery()
const actions = computed(() => {
  const user = authUser.value
  const puede = Boolean(user && 'can_impersonate' in user && user.can_impersonate)
  const impersonando = Boolean(user && 'is_impersonating' in user && user.is_impersonating)
  return [
    {
      title: 'Cerrar sesión',
      path: { name: 'auth-logout' },
      icon: 'lucide-log-out'
    },
    ...puede || impersonando
      ? [{
        title: 'Personificar',
        path: { name: 'auth-impersonate' },
        icon: 'lucide-users'
      }]
      : []
  ]
})
const impersonatingAlert = computed(() => Boolean(
  authUser.value && 'is_impersonating' in authUser.value && authUser.value.is_impersonating
))
const username = computed(() => {
  const user = authUser.value
  return user && 'username' in user ? user.username : ''
})
const tippy = computed(() => ({
  content: `<div class="fw-bold text-start">Cuenta</div><div class="text-truncate text-start text-light">${authUser.value?.name ?? ''}</div>`,
  allowHTML: true
}))
</script>

<template>
  <BDropdown v-if="authUser" variant="link" class="link-dark wh-34 p-0" no-caret strategy="fixed"
    menu-class="shadow fill-max-340" v-tippy="tippy">
    <template #button-content>
      <img src="@/assets/images/user.png" width="22" height="22" alt="Cuenta">
    </template>
    <p v-if="impersonatingAlert" class="text-center text-danger fw-bold pe-3">
      Personificado
    </p>
    <p class="m-3 mt-2">
      <span class="h5 d-block fw-semibold" v-text="authUser.name" />
      <span class="text-muted" v-text="username" />
    </p>
    <div class="mx-2">
      <BButton v-for="action in actions" :key="action.title" :to="action.path" variant="link"
        class="me-3 link-primary">
        <UIcon :name="action.icon" class="me-1" />
        {{ action.title }}
      </BButton>
    </div>
  </BDropdown>
</template>

<style scoped>
.fill-max-340 {
  width: calc(100vw - 8px);
  max-width: 340px;
}
</style>
