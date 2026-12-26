<script setup lang="ts">
import { useDespachadorAreasQuery } from '@/stores/despachador'
import UIcon from '@/components/commons/unplugin-icons/UIcon.vue'
import { useRoute } from 'vue-router'
import { ref, computed, inject, watch, type ComputedRef } from 'vue'

const mobile = inject<ComputedRef<boolean>>('app:mobile')
const show = ref(false)
const route = useRoute()
const { areas } = useDespachadorAreasQuery()
const area = computed(() => {
  if (route.matched.some(r => r.name === 'despachador-area')) {
    const area_id = parseInt(String(route.params.id))
    return areas.value?.find(a => a.id === area_id)
  }
  return null
})
const territorio = computed(() => {
  if (area.value)
    return {
      id: area.value.territorio_id,
      nombre: area.value.territorio_nombre
    }
  else if (route.name === 'despachador-areas' && route.query.territorio) {
    const territorio_id = parseInt(String(route.query.territorio))
    const area = areas.value?.find(a => a.territorio_id === territorio_id)
    return (area && {
      id: area.territorio_id,
      nombre: area.territorio_nombre
    })
  }
  return null
})
const areaOptions = computed(() => {
  const option = (route.meta.area as { option?: string } | undefined)?.option
  if (option) {
    return {
      label: option,
      options: [
        {
          label: 'RA Asignaciones',
          to: { name: 'despachador-area-ra-asignaciones' }
        },
        {
          label: 'RA Despacho manual',
          to: { name: 'despachador-area-ra-manual' }
        },
        {
          label: 'RA Órdenes de Servicio',
          to: { name: 'despachador-area-ra-ordenes' }
        },
        {
          label: 'TP Asignaciones',
          to: { name: 'despachador-area-tp-asignaciones' },
          divider: true
        },
        {
          label: 'TP Despacho manual',
          to: { name: 'despachador-area-tp-manual' }
        }
      ]
    }
  }
  return null
})
const items = computed(() => {
  return [
    {
      icon: mobile.value ? '' : 'lucide-house',
      label: mobile.value ? 'Inicio' : '',
      to: { name: 'index' },
    },
    {
      divider: !mobile.value,
      label: 'Áreas',
      to: { name: 'despachador-areas' },
    },
    ...territorio.value ? [{
      divider: !mobile.value,
      label: territorio.value.nombre,
      to: { name: 'despachador-areas', query: { territorio: territorio.value.id } },
    }] : [],
    ...area.value ? [{
      divider: !mobile.value,
      label: area.value.nombre,
      to: { name: 'despachador-area', params: { id: area.value.id } },
    }] : [],
    ...areaOptions.value && !mobile.value
      ? [{ divider: !mobile.value, options: areaOptions.value }]
      : []
  ]
})
const currentLabel = computed(() => items.value[items.value.length - 1]?.label)
const toggle = () => mobile.value && (show.value = !show.value)
watch(mobile, () => show.value = false)
</script>

<template>
  <div class="bar" @click="toggle">
    <div v-if="mobile" class="fw-semibold nav-link" v-text="currentLabel" />
    <ul class="navbar-nav" :class="{ show }">
      <template v-for="i in items" :key="i.label || i.options?.label">
        <div v-if="i.divider" class="vr" />
        <li class="nav-item">
          <router-link v-if="i.to" :to="i.to" class="nav-link">
            <UIcon v-if="i.icon" :name="i.icon" />
            <span v-if="i.label" v-text="i.label" />
          </router-link>
          <BDropdown v-if="i.options" class="nav-item" variant="link" no-caret>
            <template #button-content>
              <span class="nav-link" v-text="i.options.label" />
            </template>
            <template v-for="option in i.options.options" :key="option.label">
              <BDropdownDivider v-if="option.divider" />
              <BDropdownItem :to="option.to">{{ option.label }}</BDropdownItem>
            </template>
          </BDropdown>
        </li>
      </template>
    </ul>
  </div>
</template>

<style scoped>
:deep(.router-link-exact-active) {
  display: none;
}

.bar {
  background-color: #dadcde;
  color: rgb(100, 110, 120);
  padding: 0 4px;
  min-height: 26px;
}

.navbar-nav {
  display: none;
  flex-direction: column;
}

.navbar-nav.show {
  display: flex;
}

.nav-link {
  padding: 0 10px;
  height: 26px;
  display: flex;
  align-items: center;
  color: rgba(90, 100, 110, 1);
  font-size: 0.875em;
}

.navbar-nav.show .nav-link {
  height: 32px;
}

.vr {
  margin-top: 2px;
  margin-bottom: 2px;
}

@media (min-width: 768px) {
  .navbar-nav {
    display: flex;
    flex-direction: row;
  }
}
</style>
