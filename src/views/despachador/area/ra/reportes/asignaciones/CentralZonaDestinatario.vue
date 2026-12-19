<script setup>
import useSnackbar from '@/stores/snackbar'
import GrupoAsignacionesRA from './GrupoAsignaciones.vue'
import DestinatarioList from '@/views/despachador/area/base/DestinatarioList.vue'
import useCentrales from '@/stores/despachador-ra-centrales'
import useZonas from '@/stores/despachador-ra-zonas'
import useAsignacion from '@/stores/despachador-ra-asignacion'
import useAsignaciones from '@/stores/despachador-ra-asignaciones'
import useDestinatarios from '@/stores/despachador-destinatarios'
import useDestinatario from '@/stores/despachador-destinatario'
import { useTeleportTarget } from '@/use/useTeleportTarget'
import { useRoute } from 'vue-router'
import { ref, computed, inject } from 'vue'

const loading = inject('app:loading')
const target = useTeleportTarget('#app-footer-content')
const snackbar = useSnackbar()
const route = useRoute()
const centrales = useCentrales()
const zonas = useZonas()
const asignacion = useAsignacion()
const asignaciones = useAsignaciones()
const destinatarios = useDestinatarios()
const destinatario = useDestinatario()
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
const area_id = route.params.id
loading.value++
Promise.all([
  centrales.get(area_id),
  zonas.get(area_id),
  asignaciones.get(area_id)
]).then(() => {
  loading.value--
  initTab()
})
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
    const notify = d => snackbar.add({
      text: 'Asignar Ok.',
      color: 'success',
      icon: 'lucide-circle-check'
    })
    loading.value++
    await Promise.all(paramsList.map(d => asignacion.post(d))).then(() => notify())
    await asignaciones.get()
    loading.value--
    centralesDialog.value = false
    zonasDialog.value = false
  }
}
const activate = async active => {
  const data = { activo: active }
  loading.value++
  await Promise.all(
    selection.value.destinatarios.map(({ id }) => destinatario.put({ id, data }))
  ).catch(() => { })
  await destinatarios.get()
  loading.value--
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