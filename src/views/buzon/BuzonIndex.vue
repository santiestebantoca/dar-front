<script setup lang="ts">
import MainLayout from '@/layouts/MainLayout.vue'
import Header from '@/views/app/AppHeader.vue'
import Breadcrumb from './Breadcrumb.vue'
import { useBuzonClavesQuery } from '@/stores/buzon'
import { computed, inject, type ComputedRef } from 'vue'

const mobile = inject<ComputedRef<boolean>>('app:mobile')
const query = useBuzonClavesQuery()
const claves = computed(() => ({
  status: { loaded: query.isSuccess.value },
}))
</script>

<template>
  <MainLayout :view="mobile ? 'lhh lpr lff' : 'hHh lpr fff'">
    <template #header-content>
      <Header title="Buzón" />
      <Breadcrumb />
      <div id="buzon-header-bottom" />
    </template>
    <template #page-content>
      <div class="py-1">
        <router-view v-if="claves.status.loaded" />
      </div>
    </template>
  </MainLayout>
</template>
