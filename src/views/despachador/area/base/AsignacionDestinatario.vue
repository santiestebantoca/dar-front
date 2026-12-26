<script setup>
const props = defineProps({
  asignacion: Object,
  index: Number,
  publica: Boolean
})

import { useRaAsignacionDelete } from '@/stores/ra'
import { useTpAsignacionDelete } from '@/stores/tp'
import { ref, computed } from 'vue'

const { mutateAsync: eliminarRa } = useRaAsignacionDelete()
const { mutateAsync: eliminarTp } = useTpAsignacionDelete()
const show = ref(null)
const destinatario = computed(() => {
  const destinatario = props.asignacion.destinatario
  return (
    destinatario && {
      ...destinatario,
      classes: {
        'text-danger': !destinatario.activo,
        'fw-semibold': show.value
      }
    }
  )
})
const remove = async () => {
  if (props.publica) await eliminarTp(props.asignacion.id)
  else await eliminarRa(props.asignacion.id)
}
</script>

<template>
  <div v-if="destinatario" class="py-1 pe-3 rounded" :class="[(show ? 'my-2 py-2 bg-white shadow' : 'hover-light')]">
    <div class="hstack gap-sm-2">
      <div class="align-self-baseline">
        <span class="d-inline-block text-end me-2 text-muted" style="width:24px">
          {{ index + 1 }}
        </span>
      </div>
      <div class="col text-truncate" @click="show = !show" type="button">
        <template v-if="destinatario">
          <span :class="destinatario.classes" class="me-2 text-truncate">
            {{ destinatario.nombre }}
          </span>
          <span class="text-success fw-semibold d-none d-sm-inline">
            {{ destinatario.grupos }}
          </span>
        </template>
        <span v-else class="text-danger fw-bold">
          Asignación no válida [recomendado eliminar]
        </span>
        <div v-if="show" class="lh-lg">
          <div class="col text-truncate text-muted small hstack gap-1">
            <span>{{ asignacion.created_by }}</span>
            <span>{{ asignacion.comienza && asignacion.comienza.slice(0, -3) }}</span>
          </div>
        </div>
      </div>
      <div v-if="show">
        <bs-btn-icon icon="lucide-trash-2" color="danger" flat style="font-size:20px" title="Eliminar asignación"
          @click="remove" />
      </div>
    </div>
  </div>
</template>
