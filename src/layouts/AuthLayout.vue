<script lang="ts" setup>
import AppLayout from '@/components/layout/Layout.vue'
import AppHeader from '@/components/layout/Header.vue'
import AppFooter from '@/components/layout/Footer.vue'
import AppPageContainer from '@/components/layout/PageContainer.vue'
import AppPage from '@/components/layout/Page.vue'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  view?: string
  pageClass?: string
}>(), {
  view: 'hhh lpr fff',
})
</script>

<template>
  <AppLayout :view="view" class="surface-1" v-bind="$attrs">
    <AppHeader v-if="$slots['header-content']">
      <slot name="header-content" />
    </AppHeader>
    <AppFooter>
      <div id="app-footer-content" />
    </AppFooter>
    <AppPageContainer>
      <AppPage :class="pageClass">
        <slot name="page-content" />
      </AppPage>
    </AppPageContainer>
  </AppLayout>
</template>
