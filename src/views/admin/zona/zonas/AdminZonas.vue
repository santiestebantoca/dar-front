<script setup>
const props = defineProps({ grid: Boolean, newItem: Function, linkItem: Function })

import ZonasFilter from './filter/ZonasFilter.vue'
import ZonasGrid from './ZonasGrid.vue'
import { useAdminZonasLista } from '@/stores/admin-zonas'
import { onUnmounted, provide } from 'vue'

const lista = useAdminZonasLista()
provide('admin-zonas:lista', lista)
onUnmounted(() => lista.reset())
</script>

<template>
  <div>
    <ZonasFilter v-show="grid" style="max-width: 500px" class="mb-3" />
    <ZonasGrid v-show="grid" @rowClick="linkItem" @new="newItem" />
    <router-view />
  </div>
</template>
