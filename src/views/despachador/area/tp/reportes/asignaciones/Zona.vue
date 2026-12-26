<script setup>
import { useTpZonasQuery, useTpAsignacionesQuery } from '@/stores/tp'
import { useDespachadorDestinatarios } from '@/stores/despachador'
import GrupoAsignaciones from './GrupoAsignaciones.vue'
import { useRoute } from 'vue-router'
import { ref, computed, reactive, inject, watch } from 'vue'

const route = useRoute()
const area_id = computed(() => route.params.id)
const zonasQuery = useTpZonasQuery(area_id)
const asignacionesQuery = useTpAsignacionesQuery(area_id)
const destinatariosQuery = useDespachadorDestinatarios(area_id)
const zonas = computed(() => zonasQuery.zonas.value)
const asignacionesStore = reactive({ data: asignacionesQuery.asignaciones })
const up = ref(null)
const tab = ref(null)
const tabs = computed(() =>
  up.value && [
    {
      title: 'Zonas',
      disabled: !zonas.value.length,
      active: tab.value === 1
    }
  ])
const asignaciones = computed(() =>
  asignacionesStore.data.map(a => ({
    ...a,
    destinatario: destinatariosQuery.data.value.find(d => d.id === a.destinatario_id)
  })))
const initTab = () => {
  if (zonas.value.length) tab.value = 1
  else tab.value = 0
  up.value = true
}
let inicializado = false
watch(
  [() => zonasQuery.status.value, () => asignacionesQuery.status.value],
  ([a, b]) => {
    if (!inicializado && a === 'success' && b === 'success') {
      inicializado = true
      initTab()
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="px-1">
    <div class="position-sticky top-0 pb-1 bg-white z-1">
      <ul class="nav nav-tabs">
        <li class="nav-item" v-for="item in tabs">
          <a class="nav-link lh-sm" href="#" :class="{ disabled: item.disabled, 'active fw-600': item.active }"
            v-text="item.title" />
        </li>
      </ul>
    </div>
    <div v-if="tab === 0" class="alert alert-light text-center mt-4">
      No se encontraron zonas asociadas al área.
    </div>
    <div v-else-if="tab === 1">
      <GrupoAsignaciones v-for="zona in zonas" :asignaciones="asignaciones.filter(_ => _.zona_id === zona.id)"
        :zona="zona" :key="zona.id" />
    </div>
  </div>
</template>