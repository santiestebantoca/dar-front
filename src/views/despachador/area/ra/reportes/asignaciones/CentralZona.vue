<script setup>
import GrupoAsignacionesRA from './GrupoAsignaciones.vue'
import { useRaCentralesQuery, useRaZonasQuery, useRaAsignacionesQuery } from '@/stores/ra'
import { useDespachadorDestinatarios } from '@/stores/despachador'
import { useRoute } from 'vue-router'
import { ref, computed, reactive, inject, watch } from 'vue'

const route = useRoute()
const area_id = computed(() => route.params.id)
const centralesQuery = useRaCentralesQuery(area_id)
const zonasQuery = useRaZonasQuery(area_id)
const asignacionesQuery = useRaAsignacionesQuery(area_id)
const destinatariosQuery = useDespachadorDestinatarios(area_id)
const centrales = reactive({ data: centralesQuery.centrales })
const zonas = reactive({ data: zonasQuery.zonas })
const asignaciones = reactive({ data: asignacionesQuery.asignaciones })
const up = ref(null)
const tab = ref(null)
const tabs = computed(() => (
  up.value && [
    {
      title: 'Centrales',
      disabled: !centrales.data.length,
      active: tab.value === 1,
      click: () => (tab.value = 1)
    },
    {
      title: 'Zonas',
      disabled: !zonas.data.length,
      active: tab.value === 2,
      click: () => (tab.value = 2)
    }
  ]
))
const asignaciones_ = computed(() =>
  asignaciones.data.map(a => ({
    ...a,
    destinatario: destinatariosQuery.data.value.find(d => d.id === a.destinatario_id)
  })))
const initTab = () => {
  if (centrales.data.length) tab.value = 1
  else if (zonas.data.length) tab.value = 2
  else tab.value = 0
  up.value = true
}
let inicializado = false
watch(
  [() => centralesQuery.status.value, () => zonasQuery.status.value, () => asignacionesQuery.status.value],
  ([a, b, c]) => {
    if (!inicializado && a === 'success' && b === 'success' && c === 'success') {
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
            @click.prevent="item.click" v-text="item.title" />
        </li>
      </ul>
    </div>
    <div v-if="tab === 0" class="alert alert-light text-center mt-4">
      No se encontraron centrales o zonas asociadas al área.
    </div>
    <div v-else-if="tab === 1">
      <GrupoAsignacionesRA v-for="central in centrales.data"
        :asignaciones="asignaciones_.filter(_ => _.central_id === central.id)" :central="central" :key="central.id" />
    </div>
    <div v-else-if="tab === 2">
      <GrupoAsignacionesRA v-for="zona in zonas.data" :asignaciones="asignaciones_.filter(_ => _.zona_id === zona.id)"
        :zona="zona" :key="zona.id" />
    </div>
  </div>
</template>