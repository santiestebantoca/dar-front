<script setup>
const props = defineProps({
  sticky: Boolean,
  top: { type: Number, default: 0 },
  stickyParentShadow: Boolean
})

import { ref, computed, inject, watchEffect, onUnmounted } from 'vue'

const mobile = inject('app:mobile')
const header = inject('layout:header')
const floating = ref(false)
const fixedTop = computed(() => `${props.top}px`)
const vIntersect = {
  mounted: el => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => floating.value = !entry.isIntersecting)
      },
      {
        root: null, // viewport
        threshold: 0,
        rootMargin: `-${props.top}px 0px 0px 0px`
      })
    observer.observe(el)
  }
}
// It shoud'nt be here (not that way)
watchEffect(() => header.value.stopShadowOnScroll = floating.value)
onUnmounted(() => header.value.stopShadowOnScroll = null)
</script>

<template>
  <template v-if="props.sticky">
    <div v-intersect />
    <div v-if="floating" style="height: 54px;" /> <!-- same overview height (should be dinamic) -->
  </template>
  <div class="overview" :class="{ mobile, large: !mobile, floating }" v-bind="$attrs">
    <slot />
  </div>
</template>

<style scoped>
.mobile {
  --overview-padding: 4px;
}

.large {
  --overview-padding: 4px 16px;
}

.overview {
  padding: var(--overview-padding);
  background: var(--gg-light-2);
  display: flex;
  align-items: center;
  column-gap: 16px;
  min-height: 54px;
}

.overview.floating {
  position: fixed;
  top: v-bind(fixedTop);
  left: 0;
  width: 100%;
  z-index: 1;
  box-shadow: var(--bs-box-shadow);
}
</style>