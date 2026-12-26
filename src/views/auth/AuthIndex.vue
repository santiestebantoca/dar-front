<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
</script>

<template>
  <AuthLayout page-class="px-3">
    <template #header-content>
      <div class="container-fluid hstack py-md-1 bg-light">
        <span class="navbar-brand mx-auto">DAR</span>
      </div>
    </template>
    <template #page-content>
      <router-view />
    </template>
  </AuthLayout>
</template>
