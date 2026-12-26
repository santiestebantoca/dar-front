<script setup lang="ts">
import MainLayout from '@/layouts/MainLayout.vue'
import Header from '@/views/app/AppHeader.vue'
import Breadcrumb from './Breadcrumb.vue'
import { useDespachadorAreasQuery, useDespachadorGruposQuery } from '@/stores/despachador'
import { computed, inject, type ComputedRef } from 'vue'

const mobile = inject<ComputedRef<boolean>>('app:mobile')
const areas = useDespachadorAreasQuery()
const grupos = useDespachadorGruposQuery()
const ready = computed(() => !areas.isPending.value && !grupos.isPending.value)
</script>

<template>
  <MainLayout :view="mobile ? 'lhh lpr lff' : 'hHh lpr fff'">
    <template #header-content>
      <Header title="Despachador" />
      <Breadcrumb />
    </template>
    <template #page-content>
      <div class="status" id="despachador-status" :class="{ mobile, large: !mobile }" />
      <router-view v-if="ready" />
    </template>
  </MainLayout>
</template>

<style scoped>
.mobile {
  --min-height: 0;
  --padding-x: 4px;
}

.large {
  --min-height: 24px;
  --padding-x: 16px;
}

.status {
  display: flex;
  justify-content: end;
  padding-top: 4px;
  padding-bottom: 4px;
  gap: 4px;
  min-height: var(--min-height);
  padding-left: var(--padding-x);
  padding-right: var(--padding-x);
}
</style>
