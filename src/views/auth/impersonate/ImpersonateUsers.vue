<script setup lang="ts">
import { useAuthQuery, useImpersonate } from '@/stores/auth'
import type { UsuarioOpcion } from '@/types/api'
import BotonEnvio from '@/components/commons/BotonEnvio.vue'
import IndicadorCarga from '@/components/commons/IndicadorCarga.vue'
import { computed, inject, ref, type ComputedRef, type Ref } from 'vue'

interface ImpersonateUserItem extends UsuarioOpcion {
  area?: string
  registration_key?: string
}

interface ImpersonateStore {
  users: ComputedRef<ImpersonateUserItem[]>
  search: Ref<string>
  isFiltered: ComputedRef<boolean>
  isLoading: ComputedRef<boolean>
}

const { authUser } = useAuthQuery()
const impersonateQuery = inject<ImpersonateStore>('auth:impersonate')!
const { mutate: impersonar, asyncStatus } = useImpersonate()
const mobile = inject<ComputedRef<boolean>>('app:mobile', computed(() => false))
const items = computed(() => impersonateQuery.users.value)
const objetivo = ref<number | null>(null)
const cargando = computed(() => asyncStatus.value === 'loading')
const personificar = (id: number) => {
  if (cargando.value) return
  objetivo.value = id
  impersonar(id)
}
const esActual = (id: number) => authUser.value?.id === id
</script>

<template>
  <IndicadorCarga v-if="impersonateQuery.isLoading.value" inline texto="Buscando usuarios..." class="mb-3" />
  <BAccordion v-else-if="items.length" class="root">
    <BAccordionItem v-for="item in items" :key="item.id" :title="item.name">
      <p class="my-2">
        <span v-if="item.username" class="text-muted" v-text="'<' + item.username + '>'" />
        <span v-if="item.registration_key" class="text-danger fw-semibold"
          v-text="' -' + item.registration_key" />
      </p>
      <p v-if="item.area" class="text-secondary">@ {{ item.area }}</p>
      <template v-if="!esActual(item.id)">
        <BotonEnvio variant="success" :loading="cargando && objetivo === item.id"
          :disabled="esActual(item.id) || (cargando && objetivo !== item.id)"
          texto-cargando="Personificando..." @click.stop="personificar(item.id)">
          <ILucideCornerDownRight />
          <span v-if="!mobile" class="ms-2">Personificar</span>
        </BotonEnvio>
      </template>
    </BAccordionItem>
  </BAccordion>
  <p v-else class="text-muted mb-0">No se encontraron usuarios.</p>
</template>

<style scoped>
.root {
  --bs-accordion-active-bg: transparent;
  --bs-accordion-btn-focus-box-shadow: none;
}

.root :deep(.accordion-body) {
  padding-top: 12px;
}

.root :deep(.accordion-button:not(.collapsed)) {
  box-shadow: none;
}
</style>
