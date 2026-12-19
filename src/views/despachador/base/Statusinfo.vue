<script setup>
const props = defineProps({
  success: Boolean,
  warning: Boolean,
  danger: Boolean,
  secondary: Boolean,
  label: String,
  value: [String, Number],
  ifValue: Boolean,
})
import { computed } from 'vue'
const _class = computed(() => {
  const cls = []
  if (props.success) cls.push('success')
  if (props.warning) cls.push('warning')
  if (props.danger) cls.push('danger')
  if (props.secondary) cls.push('secondary')
  if (props.ifValue && !props.value) cls.push('d-none')
  return cls
})
</script>

<template>
  <div class="hstack gap-1 px-1 text-white small" :class="_class" style="height:26px">
    <ILucideArrowUp v-if="success" class="icon" />
    <ILucideTriangleAlert v-if="warning" class="icon" />
    <ILucideArrowDown v-if="danger" class="icon" />
    <span v-if="label" v-text="label" />
    <span v-text="value" class="mx-1" />
  </div>
</template>

<style scoped>
.icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.secondary {
  background: #606362;
}

.warning {
  background: #FB8C00;
  /* background: #F99D1C; */
}

.danger {
  background: #D71920;
}

.success {
  background: #4CAF50;
  /* background: #B4CC38; */
}
</style>