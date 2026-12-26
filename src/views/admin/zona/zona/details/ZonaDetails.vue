<script setup>
const props = defineProps({ back: Function })

import Actions from './DetailsActions.vue'
import { computed, inject } from 'vue'

const detalle = inject('admin-zonas:detalle')
const data = computed(() => detalle.zona.value ?? {})
const data_ = computed(() => [
  { label: 'Nombre', value: data.value.nombre },
  { label: 'Descripción', value: data.value.descripcion },
  { label: 'Pertenece al Área ', value: data.value.area?.nombre },
  { label: 'Descripción del Área', value: data.value.area?.descripcion },
  { label: 'El Área pertenece al territorio', value: data.value.area?.territorio },
])
</script>

<template>
  <div class="data-box">
    <div class="data-header">
      <bs-btn-back @click="back" />
      <Actions class="ms-auto" />
    </div>
    <div v-for="{ label, value, cls } in data_" :key="value">
      <label v-text="label" class="data-label" />
      <div v-text="value" :class="cls" class="data-value" />
    </div>
    <router-view />
  </div>
</template>
