<script setup>
import { useNotificaciones } from '@/composables/useNotificaciones'
import GrupoAsignacionesRA from './GrupoAsignaciones.vue'
import DestinatarioList from '@/views/despachador/area/base/DestinatarioList.vue'
import { useRaCentralesQuery, useRaZonasQuery, useRaAsignacionCreate, useRaAsignacionesQuery } from '@/stores/ra'
import { useDespachadorDestinatarios, useDespachadorDestinatarioUpdate } from '@/stores/despachador'
import { useTeleportTarget } from '@/use/useTeleportTarget'
import { useRoute } from 'vue-router'
import { ref, computed, reactive, watch } from 'vue'

const target = useTeleportTarget('#app-footer-content')
const { exito } = useNotificaciones()
const route = useRoute()
const area_id = computed(() => route.params.id)
const centralesQuery = useRaCentralesQuery(area_id)
const zonasQuery = useRaZonasQuery(area_id)
const asignacionesQuery = useRaAsignacionesQuery(area_id)
const destinatariosQuery = useDespachadorDestinatarios(area_id)
const { mutateAsync: crearAsignacion } = useRaAsignacionCreate()
const { mutateAsync: actualizarDestinatario } = useDespachadorDestinatarioUpdate()
const centrales = reactive({ data: centralesQuery.centrales })
const zonas = reactive({ data: zonasQuery.zonas })
const asignaciones = reactive({ data: asignacionesQuery.asignaciones })
const destinatarios = reactive({ data: destinatariosQuery.data })
const selection = ref({
  destinatarios: [],
  zonas: [],
  centrales: []
})
const centralesDialog = ref(null)
const zonasDialog = ref(null)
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
    },
    {
      title: 'Destinatarios',
      disabled: !destinatarios.data.length,
      active: tab.value === 3,
      click: () => (tab.value = 3)
    }
  ]
))
const asignaciones_ = computed(() =>
  asignaciones.data.map(a => ({
    ...a,
    destinatario: destinatarios.data.find(d => d.id === a.destinatario_id)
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
const resetSelection = () => {
  selection.value.destinatarios = selection.value.zonas = selection.value.centrales = []
}
const drop = async () => {
  const paramsList = []
  if (selection.value.centrales.length) {
    selection.value.destinatarios.forEach(destinatario => {
      selection.value.centrales.forEach(central => {
        paramsList.push({ central_id: central.id, region_id: central.region_id, destinatario_id: destinatario.id })
      })
    })
  } else if (selection.value.zonas.length) {
    selection.value.destinatarios.forEach(destinatario => {
      selection.value.zonas.forEach(zona => {
        paramsList.push({ zona_id: zona.id, destinatario_id: destinatario.id })
      })
    })
  }
  if (paramsList.length) {
    const notify = () => exito('Asignar Ok.')
    for (const params of paramsList) await crearAsignacion(params)
    notify()
    centralesDialog.value = false
    zonasDialog.value = false
  }
}
const activate = async active => {
  try {
    for (const { id } of selection.value.destinatarios) {
      await actualizarDestinatario({ id, data: { activo: active } })
    }
  } catch {
    // El error lo notifica el interceptor global.
  }
}
</script>

<template>
  <div class="px-1">
    <div class="position-sticky top-0 pb-1 bg-white z-1">
      <ul class="nav nav-tabs">
        <li class="nav-item" v-for="item in tabs">
          <a class="nav-link lh-sm" href="#" :class="{ disabled: item.disabled, 'active fw-600': item.active }"
            @click.prevent="item.click" v-text="item.title"></a>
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
    <div v-else-if="tab === 3">
      <DestinatarioList v-model="selection.destinatarios" />
    </div>
    <Teleport v-if="target" to="#app-footer-content">
      <Transition>
        <div v-if="selection.destinatarios.length" class="footer hstack justify-content-center gap-2">
          <bs-btn-footer class="text-light" label="Central" icon="lucide-corner-down-right" @click="centralesDialog = true" />
          <bs-btn-footer class="text-light" label="Zona" icon="lucide-corner-down-right" @click="zonasDialog = true" />
          <!-- Activar / Desactivar -->
          <bs-dropdown>
            <bs-dropdown-toggle>
              <bs-btn-footer class="text-light" label="Activar" icon="lucide-square-check" />
            </bs-dropdown-toggle>
            <bs-dropdown-menu class="dropdown-menu-dark">
              <bs-dropdown-item label="Activar" icon="lucide-check" @click="activate(true)" />
              <bs-dropdown-item label="Desactivar" icon="lucide-x" @click="activate(false)" />
            </bs-dropdown-menu>
          </bs-dropdown>
        </div>
      </Transition>
    </Teleport>
    <!-- Centrales Dialog -->
    <bs-dialog v-model="centralesDialog" fullSmDown @hidden="resetSelection">
      <bs-dialog-header label="Centrales" />
      <bs-dialog-body class="p-1 overflow-auto">
        <!-- Centrales List -->
        <ul class="list-group list-group-flush">
          <li v-for="i in centrales.data" :key="i.id" class="list-group-item px-2 py-c text-truncate border-0 bg-light">
            <input type="checkbox" :value="i" v-model="selection.centrales">
            <span v-text="i.nombre" class="mx-2" />
          </li>
        </ul>
      </bs-dialog-body>
      <bs-dialog-footer class="footer justify-content-center">
        <bs-btn-footer class="text-light" label="Asignar" icon="lucide-check" @click="drop"
          :disabled="!selection.centrales.length" />
      </bs-dialog-footer>
    </bs-dialog>
    <!-- Zonas Dialog -->
    <bs-dialog v-model="zonasDialog" fullSmDown @hidden="resetSelection">
      <bs-dialog-header label="Zonas" />
      <bs-dialog-body class="p-1 overflow-auto">
        <!-- Zonas List -->
        <ul class="list-group list-group-flush">
          <li v-for="i in zonas.data" :key="i.id" class="list-group-item px-2 py-c text-truncate border-0 bg-light">
            <input type="checkbox" :value="i" v-model="selection.zonas">
            <span v-text="i.nombre" class="mx-2" />
          </li>
        </ul>
      </bs-dialog-body>
      <bs-dialog-footer class="footer justify-content-center">
        <bs-btn-footer class="text-light" label="Asignar" icon="lucide-check" @click="drop"
          :disabled="!selection.zonas.length" />
      </bs-dialog-footer>
    </bs-dialog>
  </div>
</template>

<style scoped>
@media (max-width:991.98px) {
  .nav-tabs .nav-link {
    --bs-nav-link-padding-x: .7rem;
    font-size: .875em;
    font-weight: 600;
  }
}

.list-group-item:nth-child(even) {
  --bs-bg-opacity: 0.2;
}

.py-c {
  padding-top: 6px;
  padding-bottom: 6px;
}

.footer {
  background: rgba(var(--bs-dark-rgb), .96);
  padding: 0;
}

.footer>* {
  margin: 0;
}

.v-enter-active,
.v-leave-active {
  transition: all .3s ease-in-out;
}

.v-enter-from,
.v-leave-to {
  transform: translateY(30px);
  opacity: 0;
}
</style>