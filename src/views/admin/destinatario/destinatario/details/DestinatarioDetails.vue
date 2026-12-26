<script setup>
const props = defineProps({ back: Function })

import Actions from './DetailsActions.vue'
import { computed, inject } from 'vue'

const detalle = inject('admin-destinatarios:detalle')
const data = computed(() => detalle.destinatario.value ?? {})
const data_ = computed(() => [
  { label: 'Nombre', value: data.value.name },
  { label: 'Clave', value: data.value.clave_reparador || '-' },
  { label: 'Pin', value: data.value.pin || '-' },
  { label: 'Teléfono', value: data.value.telefono || '-' },
  { label: 'Correo', value: data.value.correo || '-' },
  { label: 'Activo', value: data.value.activo ? 'Sí' : 'No' },
])
const areas = computed(() => data.value.areas ?? [])
const smsgrupos = computed(() => data.value.smsgrupos ?? [])
const grupos = computed(() => data.value.grupos ?? [])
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
    <div>
      <label class="data-label">Áreas asociadas</label>
      <ul class="data-ul">
        <template v-if="areas.length">
          <li v-for="a in areas" :key="a.id" v-text="a.nombre" />
        </template>
        <li v-else>-</li>
      </ul>
    </div>
    <div>
      <label class="data-label">Grupos de mensajería</label>
      <ul class="data-ul">
        <template v-if="smsgrupos.length">
          <li v-for="g in smsgrupos" :key="g.id">
            <span v-text="g.nombre" />
            <span class="mx-1">-</span>
            <span class="text-muted" v-text="g.descripcion" />
          </li>
        </template>
        <li v-else>-</li>
      </ul>
    </div>
    <div>
      <label class="data-label">Grupos de intervención</label>
      <ul class="data-ul">
        <template v-if="grupos.length">
          <li v-for="g in grupos" :key="g.id">
            <span v-text="g.nombre" />
            <span class="mx-1">-</span>
            <span class="text-muted" v-text="g.descripcion" />
          </li>
        </template>
        <li v-else>-</li>
      </ul>
    </div>
    <router-view />
  </div>
</template>