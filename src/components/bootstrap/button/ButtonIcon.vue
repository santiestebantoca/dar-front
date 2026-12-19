<script setup>
const props = defineProps({
  icon: String,
  size: { type: String, default: '38px' },
  round: { type: Boolean, default: true }, // makes a circle shaped button (for icon)
  square: Boolean
})

import BsBtn from './Button.vue'
import UIcon from '@/components/commons/unplugin-icons/UIcon.vue'
import { computed } from 'vue'

const attrs = computed(() => ({
  size: props.size,
  ...props.square ? { square: true } : {},
  ...!props.square && props.round ? { round: true } : {}
}))
</script>

<template>
  <bs-btn class="btn-icon" v-bind="attrs">
    <UIcon v-if="icon" :name="icon" />
    <slot />
  </bs-btn>
</template>

<style scoped>
.btn-icon {
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-icon :deep(svg) {
  display: flex;
}
</style>