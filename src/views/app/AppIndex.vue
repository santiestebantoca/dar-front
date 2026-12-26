<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
import Header from './AppHeader.vue'
import { useAuthQuery } from '@/stores/auth'
import UIcon from '@/components/commons/unplugin-icons/UIcon.vue'
import { computed } from 'vue'

const { authUser } = useAuthQuery()
const actions = computed(() => {
  const user = authUser.value
  if (!user || !('username' in user)) return []
  const { admin, admin_territorial, despachador } = user
  return [
    ...admin || admin_territorial
      ? [{
        label: 'Administrador',
        to: { name: 'admin' },
        icon: 'lucide-settings',
        class: 'btn-info'
      }] : [],
    ...despachador
      ? [{
        label: 'Despachador',
        to: { name: 'despachador' },
        icon: 'lucide-list-checks',
        class: 'btn-primary'
      }] : [],
    ...admin
      ? [{
        label: 'Dashboard',
        to: { name: 'dashboard' },
        icon: 'lucide-gauge',
        class: 'btn-secondary'
      }] : []
  ]
})
</script>

<template>
  <AuthLayout>
    <template #header-content>
      <Header title="Inicio" />
      <div class="welcome">Bienvenido</div>
    </template>
    <template #page-content>
      <div class="grid px-2 pt-2 pt-md-5">
        <h4 class="bg-light p-3 text-primary-emphasis">INICIO</h4>
        <template v-for="action in actions" :key="action.label">
          <router-link :to="action.to" class="btn text-white p-3 w-100" :class="action.class">
            <UIcon :name="action.icon" style="font-size: 48px" />
            <div class="mt-2 lead" v-text="action.label" />
          </router-link>
        </template>
      </div>
    </template>
  </AuthLayout>
</template>

<style scoped>
.welcome {
  height: 26px;
  display: flex;
  align-items: center;
  background-color: #dadcde;
  color: rgb(100, 110, 120);
  padding-left: 12px;
}

.grid {
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr;
  max-width: 720px;
  margin: 0 auto;
}

.grid h4 {
  grid-column: 1/-1;
}

/* BS sm */
@media (min-width: 576px) {
  .grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
