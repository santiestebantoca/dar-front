<script setup>
const props = defineProps({ grid: Boolean, newItem: Function, linkItem: Function })

import DestinatariosFilter from './filter/DestinatariosFilter.vue'
import DestinatariosGrid from './DestinatariosGrid.vue'
import { useAdminDestinatariosLista } from '@/stores/admin-destinatarios'
import { onUnmounted, provide } from 'vue'

const lista = useAdminDestinatariosLista()
provide('admin-destinatarios:lista', lista)
onUnmounted(() => lista.reset())
</script>

<template>
  <div>
    <DestinatariosFilter v-show="grid" style="max-width: 500px" class="mb-3" />
    <DestinatariosGrid v-show="grid" @rowClick="linkItem" @new="newItem" />
    <router-view />
  </div>
</template>
