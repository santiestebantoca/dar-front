<script setup lang="ts">
const model = defineModel<boolean>()
</script>

<template>
  <BModal v-model="model" title="Contactos" fullscreen="sm" no-footer>
    <div class="hstack gap-3 my-3">
      <div class="bg-info rounded-circle d-inline-flex align-items-center justify-content-center mb-auto mx-1"
        style="width: 42px; height: 42px;">
        <ILucideUser style="color:var(--bs-light); font-size: 1.7rem" />
      </div>
      <div>
        <h6 class="fw-semibold">Oney Rodríguez Crespo</h6>
        <p class="text-muted mb-2">
          +5352181307<br>
          oney.rodriguez@etecsa.cu
        </p>
      </div>
    </div>
  </BModal>
</template>
