<script setup>
const props = defineProps(['id'])

import { useAdminDestinatarioQuery } from '@/stores/admin-destinatarios'
import { computed, provide } from 'vue'

const detalle = useAdminDestinatarioQuery(() => props.id)
provide('admin-destinatarios:detalle', detalle)
const { destinatario, isPending, isLoading } = detalle
const show = computed(() => destinatario.value?.id === props.id)
</script>

<template>
  <div v-if="show">
    <router-view />
  </div>
</template>