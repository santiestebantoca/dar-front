<script setup>
const props = defineProps({ outdated: Boolean })
</script>

<template>
  <bs-btn-icon size="26px" square :flat="!outdated" :color="outdated && 'danger'" :class="{ outdated }">
    <ILucideRefreshCw style="font-size: 20px" />
    <span class="small mx-2">Actualizar</span>
    <bs-tooltip placement="bottom" offset="0,10">Actualizar</bs-tooltip>
  </bs-btn-icon>
</template>

<style scoped>
.btn:not(.outdated) {
  color: var(--bs-gray-700);
  background-color: var(--bs-gray-400);
}
</style>
