<script setup>
const props = defineProps({ id: Number })

import { useAdminUsuarioQuery } from '@/stores/admin-users'
import { computed, provide } from 'vue'

const detalle = useAdminUsuarioQuery(() => props.id)
provide('admin-users:detalle', detalle)
const { usuario, isPending, isLoading } = detalle
const show = computed(() => usuario.value?.id === props.id)
</script>

<template>
  <div v-if="show">
    <router-view />
  </div>
</template>
