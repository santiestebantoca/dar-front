<!--
 if wizard is NOT terminated, the created record in deleted on unmount
 -->
<script setup>
const props = defineProps({ back: Function })

import { useNotificaciones } from '@/composables/useNotificaciones'
import { useAdminDestinatarioQuery, useAdminDestinatarioDelete } from '@/stores/admin-destinatarios'
import DestinatarioNewForm from './DestinatarioNewForm.vue'
import DestinatarioAreasFrom from '../destinatario/areas/DestinatarioAreasForm.vue'
import DestinatarioSmsgruposForm from '../destinatario/smsgrupos/DestinatarioSmsgruposForm.vue'
import DestinatarioGruposForm from '../destinatario/grupos/DestinatarioGruposForm.vue'
import { ref, watch, computed, onBeforeUnmount, provide } from 'vue'

const { exito } = useNotificaciones()
const wizard = ref(1)
const id = ref(null)
const terminated = computed(() => wizard.value === 5)
const detalle = useAdminDestinatarioQuery(() => id.value)
provide('admin-destinatarios:detalle', detalle)
const { mutate: eliminar } = useAdminDestinatarioDelete()
watch(id, async nuevo => {
  if (!nuevo) return
  await detalle.refetch()
  wizard.value++
})
watch(terminated, value => {
  if (!value) return
  exito('Registro creado.')
  props.back()
})
onBeforeUnmount(() => {
  if (id.value && !terminated.value) eliminar(id.value)
})
//
// wizard nav
const wizardLabels = ['', 'Datos generales', 'Áreas asociadas', 'Grupos de mensajería', 'Grupos de intervención']
const wizardLabel = computed(() => wizardLabels[wizard.value])
</script>

<template>
  <div class="data-box">
    <div class="data-header">
      <bs-btn-back @click="back" />
      <span class="fs-5">Nuevo registro</span>
    </div>
    <!-- wizard steps  -->
    <div v-if="!terminated" class="hstack gap-3 mt-md-1 mb-1 mb-md-3">
      <span class="wizard-step text-success" v-text="wizard" />
      <span class="opacity-50 fw-semibold" v-text="wizardLabel" />
    </div>
    <!-- / -->
    <DestinatarioNewForm v-if="wizard === 1" v-model="id" />
    <DestinatarioAreasFrom v-else-if="wizard === 2" :id="id" v-model="wizard" />
    <DestinatarioSmsgruposForm v-else-if="wizard === 3" :id="id" v-model="wizard" />
    <DestinatarioGruposForm v-else-if="wizard > 3" :id="id" v-model="wizard" end />
  </div>
</template>

<style scoped>
.wizard-step {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 2px solid currentColor;
  border-radius: 50%;
  font-size: .75rem;
  font-weight: 600;
  line-height: 1;
}
</style>
