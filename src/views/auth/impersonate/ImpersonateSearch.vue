<script setup lang="ts">
import BSearchInput from '@/components/commons/bootstrap-vue-next/BSearchInput.vue'
import type { UsuarioOpcion } from '@/types/api'
import { computed, inject, type ComputedRef, type Ref } from 'vue'

interface ImpersonateStore {
  users: ComputedRef<UsuarioOpcion[]>
  search: Ref<string>
  isFiltered: ComputedRef<boolean>
  isLoading: ComputedRef<boolean>
}

const impersonate = inject<ImpersonateStore>('auth:impersonate')!
const value = computed({
  get() { return impersonate.search.value },
  set(val: string | undefined) { impersonate.search.value = val ?? '' }
})
</script>

<template>
  <div class="position-relative w-100">
    <BSearchInput v-model="value" placeholder="Buscar usuario" autofocus search-icon :debounce="300" />
  </div>
</template>

<style scoped>
@media (max-width: 767.98px) {
  :deep(.form-control) {
    border: none;
    box-shadow: none;
    padding-left: 4px;
  }
}
</style>
