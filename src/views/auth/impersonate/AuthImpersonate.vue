<script setup lang="ts">
import ImpersonateSearch from './ImpersonateSearch.vue'
import ImpersonateUser from './ImpersonateUser.vue'
import ImpersonateUsers from './ImpersonateUsers.vue'
import { useAuthQuery, useImpersonateQuery } from '@/stores/auth'
import { computed, provide } from 'vue'

const { authUser } = useAuthQuery()
const impersonate = useImpersonateQuery()
provide('auth:impersonate', impersonate)
const list = computed(() => impersonate.isFiltered.value)
const canSearch = computed(() => Boolean(
  authUser.value && 'can_impersonate' in authUser.value && authUser.value.can_impersonate
))
</script>

<template>
  <div class="grid">
    <div class="card border-0 pt-md-4">
      <div class="header">
        <BButton to="/home" variant="link" class="link-dark wh-34 a ms-n2" aria-label="Volver a Inicio">
          <ILucideArrowLeft class="center" />
        </BButton>
        <h5 class="mb-0 b">Personificar</h5>
        <ImpersonateSearch v-if="canSearch" class="c" />
      </div>
      <div class="overflow-auto mt-3">
        <ImpersonateUsers v-if="list" />
        <ImpersonateUser v-else />
      </div>
    </div>
  </div>
</template>

<style scoped>
.grid {
  max-width: 500px;
  margin: 0 auto;
  min-height: inherit;
}

/* header */

.header {
  margin-top: .25rem;
  display: grid;
  grid-template-columns: min-content 1fr;
  grid-template-areas: "a c";
  align-items: center;
  row-gap: 1rem;
}

.header .a {
  grid-area: a;
}

.header .b {
  grid-area: b;
  display: none;
}

.header .c {
  grid-area: c;
}

@media (min-width: 768px) {
  .header {
    margin-top: 0;
    grid-template-areas: "a b" "c c";
  }

  .header .b {
    display: block;
  }
}
</style>
