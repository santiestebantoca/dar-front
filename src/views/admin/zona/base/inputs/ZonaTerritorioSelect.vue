<script setup>
const value = defineModel()
const props = defineProps(['disabled'])

import { useTerritoriosAdministradosQuery } from '@/stores/admin'
import { ref, computed, watch } from 'vue'

const { territorios } = useTerritoriosAdministradosQuery()
const oneOption = ref(null)
const options = computed(() => territorios.value)

//
// special case of one option
watch(options, ops => oneOption.value = ops?.length === 1, { immediate: true })
watch(oneOption, v => v && (value.value = options.value[0].id), { immediate: true })
</script>

<template>
  <div>
    <label for="areaSelect" class="form-label">Pertenece al territorio</label>
    <select class="form-select" :disabled="disabled || oneOption" v-model="value">
      <option v-for="{ id, nombre } in options" :key="id" :value="id" v-text="nombre" />
    </select>
  </div>
</template>
