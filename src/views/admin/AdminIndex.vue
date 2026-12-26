<script setup lang="ts">
import AltLayout from '@/layouts/AltLayout.vue'
import IndexDrawer from './IndexDrawer.vue'
import { useAdminCatalogosQuery } from '@/stores/admin'
import { ref, provide } from 'vue'

const title = ref('')
provide('page:title', title)
useAdminCatalogosQuery()
</script>

<template>
  <AltLayout class="layout" drawer-breakpoint="xl" page-class="page">
    <template #header-content>
      <div class="header">
        <BButton variant="link" class="link-dark d-xl-none wh-34" v-tippy="'Abrir menú'" v-b-toggle.drawer-left>
          <ILucideMenu class="center" />
        </BButton>
        <span class="header-title" v-text="title" />
      </div>
    </template>
    <template #drawer-content="{ up }">
      <IndexDrawer :down="!up" />
    </template>
    <template #page-content>
      <router-view />
    </template>
  </AltLayout>
</template>

<style scoped>
.layout {
  --page-padding-x: 12px;
  --header-padding-y: 4px;
  --header-padding-x: 4px;
  --header-title-font-size: 1rem;
  --header-title-font-weight: 600;
  --header-title-line-height: 1;
}

.header {
  padding: var(--header-padding-y) var(--header-padding-x);
  display: flex;
  align-items: center;
  gap: 4px;
}

.header-title {
  font-size: var(--header-title-font-size);
  font-weight: var(--header-title-font-weight);
  line-height: var(--header-title-line-height);
}

.page {
  padding-left: var(--page-padding-x);
  padding-right: var(--page-padding-x);
}

/* xl */
@media(min-width:1200px) {
  .layout {
    --page-padding-x: 32px;
    --header-padding-x: 32px;
    --header-padding-y: 16px;
    --header-title-font-size: 1.25rem;
    --header-title-font-weight: 500;
    --header-title-line-height: 1.2;
  }
}
</style>
