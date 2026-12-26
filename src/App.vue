<script setup lang="ts">
// App states
//  (auth===null)
//  (Navigation guard: notRequiresAuth) -> RequestedView *
//  (Navigation guard: requiresAuth) -> (get authUser)
//  | (auth===false) -> LoginView -> HomeView *
//  | (auth) -> RequestedView *
//  (inactivity) -> ExpirationView:logout() -> {PreviousView}
//  (server401) -> LoginView:logout() :: should never happend
//  (logout) -> LogoutView:logout() -> LoginView
import AppPresentation from './views/app/AppPresentation.vue'
import AppIdle from './views/app/AppIdle.vue'
import BarraProgreso from '@/components/commons/BarraProgreso.vue'
import { useErroresGlobalesToast } from '@/composables/useErroresGlobalesToast'
import { useBreakpoints, breakpointsBootstrapV5 } from '@vueuse/core'
import { ref, provide } from 'vue'

useErroresGlobalesToast()
const breakpoints = useBreakpoints(breakpointsBootstrapV5)
const mobile = breakpoints.smaller('md') // @media (min-width: 768px)
const xlDown = breakpoints.smaller('xl') // @media (min-width: 1200px)
const defaults = ref({
  BModal: { scrollable: true },
  BPopover: { delay: { show: 500, hide: 5 } },
  BToast: { noProgress: true }
})
provide('app:xlDown', xlDown)
provide('app:mobile', mobile)
</script>

<template>
  <BApp :defaults="defaults">
    <BarraProgreso />
    <AppPresentation>
      <RouterView />
    </AppPresentation>
    <template v-if="!mobile">
      <AppIdle :timeout="15" :warning="0.7" @expired="$router.push({ name: 'auth-expired' })" />
    </template>
  </BApp>
</template>
