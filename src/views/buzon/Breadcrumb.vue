<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const aClasses = 'px-2 text-decoration-none text-reset'
const level = computed(() => ({ home: route.name === 'buzon-home' }))
const stage = computed(() => {
  if (route.matched.some(r => r.name === 'buzon-ra-reportes'))
    return { key: 'RA Reportes', values: [{ to: { name: 'buzon-tp-reportes' }, label: 'TP Reportes' }] }
  else if (route.matched.some(r => r.name === 'buzon-tp-reportes'))
    return { key: 'TP Reportes', values: [{ to: { name: 'buzon-ra-reportes' }, label: 'RA Reportes' }] }
  else return null
})
</script>

<template>
  <div class="navbar navbar-expand-md small">
    <div class="container-fluid">
      <span v-if="level.home"> Bienvenido </span>
      <div v-else class="d-flex align-items-center">
        <router-link :class="aClasses" :to="{ name: 'buzon' }">
          <ILucideHouse style="margin-bottom: 3px;" />
        </router-link>
        <template v-if="stage">
          <div class="vr h75 bg-dark" />
          <BDropdown variant="link" no-caret>
            <template #button-content>
              <span class="px-2" v-text="stage.key" />
            </template>
            <BDropdownItem v-for="{ to, label } in stage.values" :key="label" :to="to">
              {{ label }}
            </BDropdownItem>
          </BDropdown>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.navbar {
  min-height: 26px;
  padding: 0;
  background-color: #dadcde;
  color: rgb(100, 110, 120);
}
</style>
