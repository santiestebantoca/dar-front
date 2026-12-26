<script setup>
const props = defineProps({ territorio_id: Number })

import Statusinfo from '../base/Statusinfo.vue'
import { useDespachadorAreasQuery } from '@/stores/despachador'
import AreasTree from './AreasTree.vue'
import { useTeleportTarget } from '@/use/useTeleportTarget'
import { computed } from 'vue'

const { areas } = useDespachadorAreasQuery()
const target = useTeleportTarget('#despachador-status')
const filtradas = computed(() =>
  props.territorio_id
    ? areas.value.filter(area => area.territorio_id === props.territorio_id)
    : areas.value
)
const data = computed(() => {
  const grupos = new Map()
  filtradas.value.forEach((area) => {
    if (!grupos.has(area.territorio_id)) grupos.set(area.territorio_id, [])
    grupos.get(area.territorio_id).push(area)
  })
  return [...grupos.entries()].map(([key, values]) => ({ key, values }))
})
const items = computed(() => data.value.map(d => ({
  id: d.values[0].territorio_id,
  label: d.values[0].territorio_nombre,
  children: d.values.map(d => ({
    id: d.id,
    automatico: d.automatico,
    label: d.nombre,
    to: { name: 'despachador-area', params: { id: d.id } }
  }))
})))
const count = computed(() => {
  const rows = filtradas.value
  const auto = rows.filter(area => area.automatico).length
  return { total: rows.length, auto, noauto: rows.length - auto }
})
</script>

<template>
  <div>
    <Teleport v-if="target" to="#despachador-status">
      <Statusinfo warning label="No auto" :value="count.noauto" />
      <Statusinfo success label="Auto" :value="count.auto" />
    </Teleport>
    <div class="p-1 p-md-3" style="max-width:700px">
      <AreasTree :items="items" />
    </div>
  </div>
</template>
