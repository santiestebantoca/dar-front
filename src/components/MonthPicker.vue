<script setup>
import { Datepicker } from 'vanillajs-datepicker'
import { ref } from 'vue'

const es = {
  es: {
    days: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
    daysShort: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
    daysMin: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"],
    months: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
    monthsShort: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    today: "Hoy",
    monthsTitle: "Meses",
    clear: "Borrar",
    weekStart: 1,
    format: "dd/mm/yyyy"
  }
}
const dropdown = ref(null)
const display = ref(null)
const emit = defineEmits(['change'])
const change = ev => {
  display.value = Datepicker.formatDate(ev.detail.date, 'MM yyyy', 'es')
  const month = ev.detail.date.getMonth() + 1
  const year = ev.detail.date.getFullYear()
  emit('change', { month, year })
  dropdown.value = false
}
Object.assign(Datepicker.locales, es)
const vPicker = {
  mounted: el => new Datepicker(el, { pickLevel: 1, language: 'es' })
}
</script>

<template>
  <bs-dropdown class="d-inline-block">
    <bs-dropdown-toggle v-model="dropdown" auto="outside">
      <div class="position-relative input-icon">
        <input v-model="display" class="form-control" readonly style="width: 256px" />
        <ILucideCalendarCheck class="picker-icon" />
      </div>
    </bs-dropdown-toggle>
    <bs-dropdown-menu>
      <div id="monthPicker" @changeDate="change" v-picker />
    </bs-dropdown-menu>
  </bs-dropdown>
</template>

<style scoped>
input {
  padding-right: 38px;
  cursor: pointer;
}

.picker-icon {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  font-size: 22px;
  pointer-events: none;
  color: var(--bs-secondary);
}
</style>
