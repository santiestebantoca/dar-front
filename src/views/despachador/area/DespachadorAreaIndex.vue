<script setup>
const props = defineProps({ area_id: Number })

import { useDespachadorAreasQuery, useDespachadorDestinatariosQuery } from '@/stores/despachador'
import { ref, computed, provide, inject } from 'vue'

const mobile = inject('app:mobile')
const { areas } = useDespachadorAreasQuery()
const area = computed(() => areas.value.find(item => item.id === props.area_id))
provide('despachador:area', area)
useDespachadorDestinatariosQuery(() => props.area_id)
const to = ref({
  sms: { name: 'despachador-area-sms' }
})
</script>

<template>
  <div :class="{ mobile, large: !mobile }">
    <div class="hstack px-3">
      <div class="col text-truncate">
        <div class="title">
          <span v-text="area.nombre" class="area" />
          <span v-if="$route.meta.area?.option" class="fw-light" v-text="$route.meta.area?.option" />
        </div>
      </div>
      <div class="col-auto">
        <router-link :to="to.sms">
          <ILucideMail class="text-primary-emphasis" />
        </router-link>
      </div>
    </div>
    <router-view />
  </div>
</template>

<style scoped>
.mobile {
  --title-area-display: none;
}

.large {
  --title-font-size: 1.25rem;
  --title-top: -4px;
}

.title {
  position: relative;
  top: var(--title-top);
  color: var(--bs-primary-text-emphasis);
  font-size: var(--title-font-size);
}

.title .area {
  margin-right: 8px;
  display: var(--title-area-display);
}
</style>
