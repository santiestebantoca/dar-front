<script setup lang="ts">
import { useAuthQuery } from '@/stores/auth'
import UIcon from '@/components/commons/unplugin-icons/UIcon.vue'
import { ref, computed } from 'vue'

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
const dialog = ref(false)
</script>

<template>
  <div v-if="authUser">
    <BButton variant="link" class="link-dark btn-header" @click="dialog = !dialog">
      <img src="@/assets/images/user.png" width="22" height="22" class="me-2" alt="Usuario">
      <span class="text-truncate pe-2" v-text="authUser.name" />
      <ILucideExternalLink class="ms-auto" />
    </BButton>
    <BModal v-model="dialog" title="Usuario" fullscreen="sm" no-footer>
      <p v-if="impersonatingAlert" class="text-center text-danger fw-bold">
        Personificado
      </p>
      <p>
        <span class="h5 d-block fw-semibold" v-text="authUser.name" />
        <span class="text-muted" v-text="username" />
      </p>
      <div>
        <BButton v-for="action in actions" :key="action.title" :to="action.path" variant="link"
          class="me-3 link-primary" @click="dialog = false">
          <UIcon :name="action.icon" class="me-1" />
          {{ action.title }}
        </BButton>
      </div>
    </BModal>
  </div>
</template>

<style scoped>
.btn-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  color: var(--bs-gray-700);
}
</style>
