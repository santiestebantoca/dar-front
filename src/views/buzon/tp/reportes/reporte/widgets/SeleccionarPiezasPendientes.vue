<script setup>
const value = defineModel()

import SelectWidget from './Select.vue'
import { computed, inject } from 'vue'

const store = inject('buzon-tp:reporte').options
const options = computed(() => store.data.piezas_pendientes || [])
</script>

<template>
  <div>
    <label class="my-1 small fw-semibold">Pieza</label>
    <SelectWidget v-model="value" :options="options" />
  </div>
</template>

<style scoped></style>
