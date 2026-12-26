<!-- if wizard is NOT terminated, the created record in deleted on unmount -->
<script setup>
const props = defineProps({ back: Function })

import { useNotificaciones } from '@/composables/useNotificaciones'
import { useAdminUsuarioQuery, useAdminUsuarioDelete } from '@/stores/admin-users'
import UserForm from './UserNewForm.vue'
import UserGruposForm from '../user/grupos/UserGruposForm.vue'
import UserAreasForm from '../user/areas/UserAreasForm.vue'
import { ref, watch, computed, onBeforeUnmount, provide } from 'vue'

const { exito } = useNotificaciones()
const wizard = ref(1)
const id = ref(null)
const terminated = computed(() => wizard.value === 4)
const detalle = useAdminUsuarioQuery(() => id.value)
provide('admin-users:detalle', detalle)
const { mutate: eliminar } = useAdminUsuarioDelete()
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
const wizardLabels = ['', 'Datos generales', 'Áreas que despacha', 'Grupos de intervención']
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
    <UserForm v-if="wizard === 1" v-model="id" />
    <UserAreasForm v-else-if="wizard === 2" :id="id" v-model="wizard" />
    <UserGruposForm v-else-if="wizard > 2" :id="id" v-model="wizard" end />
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
