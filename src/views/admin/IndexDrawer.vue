<script setup lang="ts">
import UserWidget from '@/views/app/widgets/user/Dialog.vue'
import HomeWidget from '@/views/app/widgets/home/Button.vue'
import nav from './base/nav'
import { useToggle } from 'bootstrap-vue-next'

withDefaults(defineProps<{ down?: boolean }>(), { down: false })

const { hide } = useToggle('drawer-left')
</script>

<template>
  <div class="h-100 d-flex flex-column bg-light-1 overflow-auto gap-1 pb-4">
    <h5 v-if="!down" class="p-3 mb-3">Administración</h5>
    <div class="px-1">
      <BButton v-for="_ in nav" :key="_.label" variant="link" class="link-primary w-100 text-start"
        :to="_.to" @click="hide()">
        <UIcon :name="_.icon" class="me-2" />
        {{ _.label }}
      </BButton>
    </div>
    <div class="m-auto" />
    <div class="border-bottom" />
    <div class="px-1" @click="hide()">
      <HomeWidget />
    </div>
    <div class="border-bottom" />
    <UserWidget class="px-1" />
  </div>
</template>
