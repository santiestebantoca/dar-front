<script setup lang="ts">
const model = defineModel<boolean>()
import { useApkQuery } from '@/stores/apk'
import { computed } from 'vue'

const { data, isPending } = useApkQuery()
const apk = computed(() => ({
  status: { loaded: !isPending.value && Boolean(data.value) },
  data: data.value ?? { version: '', link: '', descargado: 0 },
}))
</script>

<template>
  <BModal v-model="model" title="Descargar" fullscreen="sm" no-footer>
    <template v-if="apk.status.loaded">
      <div class="hstack gap-3">
        <img src="@/assets/images/dar.png" alt="DAR icon" width="72" class="rounded-3" />
        <div>
          <div class="fs-5">Consultas</div>
          <div class="text-muted">Aplicación móvil de DAR</div>
          <div class="small mt-1" v-text="apk.data.version" style="min-height: 21px;" />
        </div>
      </div>
      <div class="my-3 py-3 vstack gap-3">
        <BButton variant="outline-success" :href="apk.data.link" class="py-3">
          <ILucideDownload class="me-1" />
          Descargar para <b class="ms-1">Android</b>
        </BButton>
      </div>
    </template>
  </BModal>
</template>
