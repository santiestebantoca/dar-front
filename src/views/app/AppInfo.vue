<script setup lang="ts">
import { useInfoQuery } from '@/stores/info'
import { watch, inject, type ComputedRef } from 'vue'

const model = defineModel<boolean>()
const props = withDefaults(defineProps<{ back?: () => void }>(), { back: () => {} })
const mobile = inject<ComputedRef<boolean>>('app:mobile')
const { items, refetch } = useInfoQuery()
watch(model, val => { if (val) refetch() }, { immediate: true })
</script>

<template>
  <BModal v-model="model" title="Información" fullscreen no-footer @hidden="props.back()">
    <div :class="{ mobile }">
      <div v-for="(d, i) in items" :key="i">
        <div class="mb-li" v-html="d.html" />
      </div>
    </div>
  </BModal>
</template>

<style scoped>
.mb-li :deep(li) {
  margin-top: .5rem;
}
</style>
