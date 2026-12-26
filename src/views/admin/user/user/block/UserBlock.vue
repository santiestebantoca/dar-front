<script setup>
const props = defineProps({ back: Function })

import { useNotificaciones } from '@/composables/useNotificaciones'
import { useAdminUsuarioUpdate } from '@/stores/admin-users'
import { ref, computed, inject } from 'vue'

const detalle = inject('admin-users:detalle')
const { mutateAsync: actualizar } = useAdminUsuarioUpdate()
const { exito } = useNotificaciones()
const model = ref(true)
const user = computed(() => detalle.usuario.value ?? {})
const submit = async () => {
  const bloqueado = user.value.blocked
  const data = { registration_key: bloqueado ? '' : 'blocked' }
  const mensaje = bloqueado ? 'Registro desbloqueado.' : 'Registro bloqueado.'
  await actualizar({ id: user.value.id, data })
  exito(mensaje)
  model.value = false
}
const msg = computed(() => user.value.blocked
  ? ['desbloquear', 'permite', 'Desbloquear', 'Desbloquear registro', 'Registro desbloqueado.']
  : ['bloquear', 'impide', 'Bloquear', 'Bloquear registro', 'Registro bloqueado.']
)
</script>

<template>
	<bs-dialog v-model="model" @hidden="back" fullSmDown>
		<bs-dialog-header :label="msg[3]" />
		<bs-dialog-body>
		<p>
			Va a <span v-text="msg[0]" /> el registro de
			<span class="fw-semibold" v-text="user.name" />.
			Esta acción <span v-text="msg[1]" /> al usuario iniar sesión en el sistema.
		</p>
		<!-- <p>
			¿Desea continuar?
		</p> -->
		<br>
		<bs-btn color="primary" :label="msg[2]" @click="submit" />
		</bs-dialog-body>
	</bs-dialog>
</template>