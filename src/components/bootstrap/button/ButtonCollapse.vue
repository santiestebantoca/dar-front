<script setup>
const expanded = defineModel()

import BsBtn from './ButtonIcon.vue'
</script>

<template>
  <bs-btn flat @click.stop="expanded = !expanded" :class="{ expanded }">
    <ILucideChevronRight style="font-size: 16px" />
  </bs-btn>
</template>

<style scoped>
.expanded>svg {
  transform: rotate(-90deg);
}
</style>
