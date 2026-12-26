<script lang="ts" setup>
import AppLayout from '@/components/layout/Layout.vue'
import AppHeader from '@/components/layout/Header.vue'
import AppFooter from '@/components/layout/Footer.vue'
import AppPageContainer from '@/components/layout/PageContainer.vue'
import AppPage from '@/components/layout/Page.vue'
import AppDrawer from '@/components/layout/Drawer.vue'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  view?: string
  drawerBreakpoint?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  pageClass?: string
}>(), {
  view: 'lhh lpr fff',
  drawerBreakpoint: 'xl',
})
</script>

<template>
  <AppLayout :view="view" v-bind="$attrs">
    <AppHeader>
      <slot name="header-content" />
    </AppHeader>
    <AppFooter>
      <div id="app-footer-content" />
    </AppFooter>
    <AppDrawer class="border-end surface-3" :breakpoint="drawerBreakpoint" title="" v-slot="slotProps">
      <slot name="drawer-content" v-bind="slotProps" />
    </AppDrawer>
    <AppPageContainer>
      <AppPage :class="pageClass">
        <slot name="page-content" />
      </AppPage>
    </AppPageContainer>
  </AppLayout>
</template>
