<script lang="ts" setup>
import AppLayout from '@/components/layout/Layout.vue'
import AppHeader from '@/components/layout/Header.vue'
import AppFooter from '@/components/layout/Footer.vue'
import AppPageContainer from '@/components/layout/PageContainer.vue'
import AppPage from '@/components/layout/Page.vue'
import AppDrawer from '@/components/layout/Drawer.vue'
import { computed, inject, type ComputedRef } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  view?: string
  drawerBreakpoint?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
}>(), {
  drawerBreakpoint: 'md',
})

const mobile = inject<ComputedRef<boolean>>('app:mobile')
const resolvedView = computed(() => props.view ?? (mobile?.value ? 'hhh ppp fff' : 'hhh PPP fff'))
</script>

<template>
  <AppLayout :view="resolvedView" v-bind="$attrs">
    <AppHeader>
      <slot name="header-content" />
    </AppHeader>
    <AppFooter>
      <div id="app-footer-content" />
    </AppFooter>
    <AppDrawer class="border-end" :breakpoint="drawerBreakpoint" v-slot="slotProps">
      <slot name="drawer-content" v-bind="slotProps" />
    </AppDrawer>
    <AppPageContainer>
      <AppPage>
        <slot name="page-content" />
      </AppPage>
    </AppPageContainer>
  </AppLayout>
</template>
