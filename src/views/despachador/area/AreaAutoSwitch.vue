<script setup>
import { useDespachadorAreaLogQuery, useDespachadorAreaUpdate } from '@/stores/despachador'
import { ref, computed, inject } from 'vue'

const mobile = inject('app:mobile')
const area = inject('despachador:area')
const { mutateAsync: actualizarArea } = useDespachadorAreaUpdate()
const logQuery = useDespachadorAreaLogQuery(() => area.value?.id)
const actualizando = ref(false)

const dialog = ref(null)
const model = computed({
  get() { return area.value?.automatico ?? false },
  async set(val) {
    if (!area.value?.id) return
    actualizando.value = true
    try {
      await actualizarArea({ id: area.value.id, data: { automatico: val } })
    } finally {
      actualizando.value = false
    }
  }
})
const despachador = computed(() => ({
  area: {
    automatico: {
      data: logQuery.log.value,
      loaded: logQuery.status.value === 'success',
      loading: logQuery.isLoading.value || logQuery.isPending.value,
    }
  }
}))
const log = computed(() => despachador.value.area.automatico.data)
</script>

<template>
  <div :class="{ mobile }">
    <label class="label">Despacho automático</label>
    <div class="hstack gap-3">
      <bs-checkbox :label="area.automatico ? 'Si' : 'No'" v-model="model" class="fw-bold mb-0 py-0" />
      <bs-btn-icon flat @click="dialog = true" icon="lucide-history" size="26px">
        <bs-tooltip placement="bottom" offset="0,10">Historial de cambios</bs-tooltip>
      </bs-btn-icon>
    </div>
    <bs-dialog v-model="dialog" fullSmDown>
      <bs-dialog-header label="Despacho automático" />
      <bs-dialog-body>
        <p class="fw-bold">
          Últimas operaciones.
        </p>
        <table class="table table-sm">
          <tbody>
            <tr v-for="item in log">
              <td class="text-nowrap">Auto: {{ item.automatico }}</td>
              <td class="text-dark text-opacity-75">
                [{{ item.fecha.slice(0, 16) }}] {{ item.username }}
              </td>
            </tr>
          </tbody>
        </table>
        <p v-if="despachador.area.automatico.loaded && !log.length">No hay operaciones registradas.</p>
        <p v-if="despachador.area.automatico.loading">Cargando...</p>
      </bs-dialog-body>
    </bs-dialog>
  </div>
</template>

<style scoped>
.mobile {
  --label-font-size: .875rem;
}

.label {
  font-size: var(--label-font-size);
}
</style>