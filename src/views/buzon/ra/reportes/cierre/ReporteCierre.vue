<script setup>
const props = defineProps({ folio: String, back: Function })

import { useNotificaciones } from '@/composables/useNotificaciones'
import { useBuzonRaCierre } from '@/stores/buzon-ra'
import ClaveCierreSelect from './ClaveCierreSelect.vue'
import InfoData from './InfoData.vue'
import { ref, computed, inject } from 'vue'

const { exito, error: notificarError } = useNotificaciones()
const store = inject('buzon-ra')
const { mutateAsync: cerrar } = useBuzonRaCierre()
const reporte = computed(() => store.data.find(d => d.folio == props.folio))
const dialog = ref(true)
const claveCierre = ref(null)
const sending = ref(null)
const cerrado = ref(null)
const submit = async () => {
  const data = {
    folio: props.folio,
    clave_cierre: claveCierre.value
  }
  sending.value = true
  try {
    const res = await cerrar(data)
    if (res) {
      if (res.accepted) accepted(res.message)
      else error(res.message)
    } else error('La conexión con el servidor falló.')
  } catch {
    error('La conexión con el servidor falló.')
  } finally {
    sending.value = false
  }
}
const accepted = message => {
  exito(message)
  cerrado.value = true
  dialog.value = false
  store.del(Number(props.folio))
}
const error = message => {
  notificarError(message)
}
const hidden = () => {
  props.back()
}
const carousel = ref(0)
</script>

<template>
  <bs-dialog v-model="dialog" @hidden="hidden" fullSmDown>
    <bs-carousel v-model="carousel">
      <bs-carousel-item>
        <bs-dialog-header label="Cerrar reporte" />
        <bs-dialog-body>
          <input :disabled="sending || cerrado" @click="carousel = 1" :value="claveCierre"
            class="form-control bg-transparent mb-3" placeholder="Clave de cierre" readonly>
        </bs-dialog-body>
        <bs-dialog-footer>
          <bs-btn :disabled="!claveCierre || sending || cerrado" color="primary" icon="lucide-check" label="CERRAR"
            @click="submit" />
          <div class="mx-auto" />
          <InfoData :data="[{ text: 'FOLIO', value: folio }, { text: 'SERVICIO', value: reporte?.telefono || '#' }]" />
        </bs-dialog-footer>
      </bs-carousel-item>
      <bs-carousel-item>
        <bs-dialog-header :back="() => carousel = 0" label="Clave de cierre" />
        <bs-dialog-body class="h-sm">
          <ClaveCierreSelect v-model="claveCierre" @select="carousel = 0" />
        </bs-dialog-body>
      </bs-carousel-item>
    </bs-carousel>
  </bs-dialog>
</template>

<style scoped>
@media(min-width:576px) {
  .h-sm {
    height: 332px;
  }
}
</style>
