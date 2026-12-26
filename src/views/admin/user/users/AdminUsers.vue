<script setup>
const props = defineProps({ grid: Boolean, newItem: Function, linkItem: Function })

import UsersFilter from './filter/UsersFilter.vue'
import UsersGrid from './UsersGrid.vue'
import { useAdminUsuariosLista } from '@/stores/admin-users'
import { onUnmounted, provide } from 'vue'

const lista = useAdminUsuariosLista()
provide('admin-users:lista', lista)
onUnmounted(() => lista.reset())
</script>

<template>
  <div>
    <UsersFilter v-show="grid" style="max-width: 500px" class="mb-3" />
    <UsersGrid v-show="grid" @rowClick="linkItem" @new="newItem" />
    <router-view />
  </div>
</template>
