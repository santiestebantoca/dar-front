<script setup>
/**
 * Icono dinámico.
 *
 * Vía recomendada: la etiqueta estática auto-importada, `<ILucideSearch />` o
 * `<ILucidePlus />`, sin importar nada. Se resuelve en compilación y se
 * tree-shakea, pero NO admite nombres dinámicos.
 *
 * Este componente cubre los casos en que el nombre viene de datos (composables,
 * `v-for`, props de `bs-*`, etc.). El mapa de abajo es explícito: al ser imports
 * estáticos, `<component :is>` recibe un componente y no una cadena.
 *
 * Para añadir un icono dinámico nuevo, regístralo aquí.
 */
import { computed } from 'vue'
import ILucideArrowDown from '~icons/lucide/arrow-down'
import ILucideArrowDownWideNarrow from '~icons/lucide/arrow-down-wide-narrow'
import ILucideArrowLeft from '~icons/lucide/arrow-left'
import ILucideArrowUp from '~icons/lucide/arrow-up'
import ILucideArrowUpNarrowWide from '~icons/lucide/arrow-up-narrow-wide'
import ILucideBellOff from '~icons/lucide/bell-off'
import ILucideCalendarCheck from '~icons/lucide/calendar-check'
import ILucideCheck from '~icons/lucide/check'
import ILucideCheckCheck from '~icons/lucide/check-check'
import ILucideChevronDown from '~icons/lucide/chevron-down'
import ILucideChevronLeft from '~icons/lucide/chevron-left'
import ILucideChevronRight from '~icons/lucide/chevron-right'
import ILucideChevronUp from '~icons/lucide/chevron-up'
import ILucideCircleAlert from '~icons/lucide/circle-alert'
import ILucideCircleCheck from '~icons/lucide/circle-check'
import ILucideCode from '~icons/lucide/code'
import ILucideContact from '~icons/lucide/contact'
import ILucideCornerDownLeft from '~icons/lucide/corner-down-left'
import ILucideCornerDownRight from '~icons/lucide/corner-down-right'
import ILucideDownload from '~icons/lucide/download'
import ILucideEllipsisVertical from '~icons/lucide/ellipsis-vertical'
import ILucideExpand from '~icons/lucide/expand'
import ILucideExternalLink from '~icons/lucide/external-link'
import ILucideEye from '~icons/lucide/eye'
import ILucideEyeOff from '~icons/lucide/eye-off'
import ILucideFunnel from '~icons/lucide/funnel'
import ILucideGauge from '~icons/lucide/gauge'
import ILucideHistory from '~icons/lucide/history'
import ILucideHouse from '~icons/lucide/house'
import ILucideInfo from '~icons/lucide/info'
import ILucideLayoutGrid from '~icons/lucide/layout-grid'
import ILucideListChecks from '~icons/lucide/list-checks'
import ILucideLock from '~icons/lucide/lock'
import ILucideLogOut from '~icons/lucide/log-out'
import ILucideMail from '~icons/lucide/mail'
import ILucideMenu from '~icons/lucide/menu'
import ILucideMessageSquareMore from '~icons/lucide/message-square-more'
import ILucidePencil from '~icons/lucide/pencil'
import ILucidePlus from '~icons/lucide/plus'
import ILucidePuzzle from '~icons/lucide/puzzle'
import ILucideRefreshCw from '~icons/lucide/refresh-cw'
import ILucideSearch from '~icons/lucide/search'
import ILucideSend from '~icons/lucide/send'
import ILucideSettings from '~icons/lucide/settings'
import ILucideShrink from '~icons/lucide/shrink'
import ILucideSlidersHorizontal from '~icons/lucide/sliders-horizontal'
import ILucideSquareCheck from '~icons/lucide/square-check'
import ILucideTable from '~icons/lucide/table'
import ILucideTrash2 from '~icons/lucide/trash-2'
import ILucideTriangleAlert from '~icons/lucide/triangle-alert'
import ILucideUser from '~icons/lucide/user'
import ILucideUsers from '~icons/lucide/users'
import ILucideX from '~icons/lucide/x'

const iconMap = {
  'lucide-arrow-down': ILucideArrowDown,
  'lucide-arrow-down-wide-narrow': ILucideArrowDownWideNarrow,
  'lucide-arrow-left': ILucideArrowLeft,
  'lucide-arrow-up': ILucideArrowUp,
  'lucide-arrow-up-narrow-wide': ILucideArrowUpNarrowWide,
  'lucide-bell-off': ILucideBellOff,
  'lucide-calendar-check': ILucideCalendarCheck,
  'lucide-check': ILucideCheck,
  'lucide-check-check': ILucideCheckCheck,
  'lucide-chevron-down': ILucideChevronDown,
  'lucide-chevron-left': ILucideChevronLeft,
  'lucide-chevron-right': ILucideChevronRight,
  'lucide-chevron-up': ILucideChevronUp,
  'lucide-circle-alert': ILucideCircleAlert,
  'lucide-circle-check': ILucideCircleCheck,
  'lucide-code': ILucideCode,
  'lucide-contact': ILucideContact,
  'lucide-corner-down-left': ILucideCornerDownLeft,
  'lucide-corner-down-right': ILucideCornerDownRight,
  'lucide-download': ILucideDownload,
  'lucide-ellipsis-vertical': ILucideEllipsisVertical,
  'lucide-expand': ILucideExpand,
  'lucide-external-link': ILucideExternalLink,
  'lucide-eye': ILucideEye,
  'lucide-eye-off': ILucideEyeOff,
  'lucide-funnel': ILucideFunnel,
  'lucide-gauge': ILucideGauge,
  'lucide-history': ILucideHistory,
  'lucide-house': ILucideHouse,
  'lucide-info': ILucideInfo,
  'lucide-layout-grid': ILucideLayoutGrid,
  'lucide-list-checks': ILucideListChecks,
  'lucide-lock': ILucideLock,
  'lucide-log-out': ILucideLogOut,
  'lucide-mail': ILucideMail,
  'lucide-menu': ILucideMenu,
  'lucide-message-square-more': ILucideMessageSquareMore,
  'lucide-pencil': ILucidePencil,
  'lucide-plus': ILucidePlus,
  'lucide-puzzle': ILucidePuzzle,
  'lucide-refresh-cw': ILucideRefreshCw,
  'lucide-search': ILucideSearch,
  'lucide-send': ILucideSend,
  'lucide-settings': ILucideSettings,
  'lucide-shrink': ILucideShrink,
  'lucide-sliders-horizontal': ILucideSlidersHorizontal,
  'lucide-square-check': ILucideSquareCheck,
  'lucide-table': ILucideTable,
  'lucide-trash-2': ILucideTrash2,
  'lucide-triangle-alert': ILucideTriangleAlert,
  'lucide-user': ILucideUser,
  'lucide-users': ILucideUsers,
  'lucide-x': ILucideX,
}

const props = defineProps({
  name: String,
})

const icon = computed(() => {
  if (!props.name) return undefined
  if (!iconMap[props.name] && import.meta.env.DEV) {
    console.warn(
      `[UIcon] Icono "${props.name}" no registrado. Usa la etiqueta estática ` +
      `(<ILucideSearch />, <ILucidePlus />, ...) o agrégalo al mapa de UIcon.vue.`,
    )
  }
  return iconMap[props.name]
})
</script>

<template>
  <component :is="icon" v-if="icon" />
</template>
