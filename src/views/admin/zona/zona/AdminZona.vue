<script setup>
const props = defineProps(['id'])

import { useAdminZonaQuery } from '@/stores/admin-zonas'
import { computed, provide } from 'vue'

const detalle = useAdminZonaQuery(() => props.id)
provide('admin-zonas:detalle', detalle)
const { zona, isPending, isLoading } = detalle
const show = computed(() => zona.value?.id === props.id)
</script>

<template>
  <div v-if="show">
    <router-view />
  </div>
</template>
