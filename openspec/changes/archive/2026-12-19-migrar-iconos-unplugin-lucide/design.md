# Design

## Context

Ver `proposal.md` - Why. El proyecto es Vue 3 + Vite 7 en JavaScript sin typecheck. Registra sus propios componentes `bs-*` en `src/components/bootstrap/index.js`; `bs-icon` (`src/components/bootstrap/icons/Icon.vue`) importa la fuente vendorizada `bootstrap-icons-1.11.3` y renderiza `<i class="bi-{name}">`. `bs-btn`, `bs-btn-icon`, `bs-dropdown-item` y `bs-toast` reciben `icon` como string y generan clases `bi-*`. Navegación, acciones, filtros y asistentes usan nombres Bootstrap en datos; además hay SVGs inline y assets usados como iconos (`person.svg`, `lock.svg`, `search.svg`, `icon_up/warning/down.svg`).

`admred` sirve como referencia: `unplugin-icons` + `@iconify/json` + `unplugin-vue-components` (`IconsResolver`), etiquetas estáticas auto-importadas `<ILucideX />`, componente `UIcon` para nombres dinámicos con un mapa explícito y sin fuente de iconos.

## Goals / Non-Goals

**Goals:**
- Migrar todos los iconos de `dar` al esquema `unplugin-icons` + Iconify usado por `admred`, con Lucide como familia principal.
- Eliminar la fuente y el CSS vendorizado de Bootstrap Icons.
- Mantener el comportamiento visual/funcional y las utilidades de tamaño, color y alineación existentes.
- Dejar un mapa único y explícito para los iconos dinámicos.

**Non-Goals:**
- No migrar los componentes `bs-*` a `bootstrap-vue-next` ni convertir el proyecto a TypeScript.
- No cambiar la lógica de negocio, rutas, backend ni contratos HTTP.
- No reemplazar logos/avatares de marca (`dar.png`, `user.png`).
- No introducir requisitos de especificación nuevos: es un refactor de implementación (`skip_specs: true`).

## Decisions

### 1. Configuración de Vite y dependencias

Se añaden como `devDependencies` `unplugin-icons`, `unplugin-vue-components` y `@iconify/json`, y en `vite.config.js`:

- `Icons({ compiler: 'vue3', autoInstall: true })`
- `Components({ resolvers: [IconsResolver()], dts: false })`

Se omite `BootstrapVueNextResolver` porque `dar` no usa `bootstrap-vue-next` (sus `bs-*` son propios). Se usa `dts: false` porque el proyecto es JavaScript y no tiene typecheck; así no se añade un `components.d.ts` generado sin consumo.

Alternativas consideradas:
- Mantener Bootstrap Icons como fuente: rechazado porque carga la fuente completa y mantiene el acoplamiento a `bi-*`.
- Instalar solo `@iconify-json/lucide`: rechazado para replicar la configuración de `admred` y permitir iconos puntuales de otros conjuntos si hiciera falta.

### 2. Iconos estáticos vs dinámicos

- Icono fijo en plantilla: etiqueta estática auto-importada, por ejemplo `<ILucideSearch />` o `<ILucideSettings />`.
- Icono cuyo nombre viene de datos, `v-for` o un `computed`: `<UIcon :name="'lucide-...'" />`.
- `src/components/commons/unplugin-icons/UIcon.vue` mantiene un mapa explícito de nombres `lucide-*` a imports estáticos `~icons/lucide/...`, y avisa en desarrollo si el nombre no está registrado (equivalente a `admred`). No se resuelven nombres arbitrarios en runtime.
- Los nombres en datos (`nav.js`, acciones, `useNavigation`, etc.) pasan a la convención `lucide-kebab-case`.

`UIcon` no tiene API de tamaño: renderiza el componente SVG como raíz única y deja que clases/estilos del llamador controlen tamaño, color y alineación.

### 3. Mapa de nombres Bootstrap a Lucide

| Bootstrap Icons usado | Clave Lucide |
| --- | --- |
| `people` | `lucide-users` |
| `person` | `lucide-user` |
| `person-rolodex` | `lucide-contact` |
| `send` | `lucide-send` |
| `puzzle` | `lucide-puzzle` |
| `table` | `lucide-table` |
| `code` | `lucide-code` |
| `chat-square-dots` | `lucide-message-square-more` |
| `gear` | `lucide-settings` |
| `list-check` | `lucide-list-checks` |
| `speedometer2` | `lucide-gauge` |
| `pencil` | `lucide-pencil` |
| `three-dots-vertical` | `lucide-ellipsis-vertical` |
| `plus-lg` | `lucide-plus` |
| `search` | `lucide-search` |
| `sliders2` | `lucide-sliders-horizontal` |
| `x` / `x-lg` | `lucide-x` |
| `arrow-return-left` | `lucide-corner-down-left` |
| `arrow-return-right` | `lucide-corner-down-right` |
| `arrow-clockwise` | `lucide-refresh-cw` |
| `sort-up` | `lucide-arrow-up-narrow-wide` |
| `sort-down-alt` | `lucide-arrow-down-wide-narrow` |
| `arrows-collapse` | `lucide-shrink` |
| `arrows-expand` | `lucide-expand` |
| `box-arrow-right` | `lucide-log-out` |
| `box-arrow-up-right` | `lucide-external-link` |
| `calendar2-check` | `lucide-calendar-check` |
| `check2` / `check-lg` | `lucide-check` |
| `check2-all` | `lucide-check-check` |
| `check2-circle` | `lucide-circle-check` |
| `check2-square` | `lucide-square-check` |
| `chevron-right` | `lucide-chevron-right` |
| `clock-history` | `lucide-history` |
| `download` | `lucide-download` |
| `envelope-fill` | `lucide-mail` |
| `exclamation-circle-fill` | `lucide-circle-alert` |
| `exclamation-square` | `lucide-triangle-alert` |
| `exclamation-triangle` / `-fill` | `lucide-triangle-alert` |
| `eye` / `eye-slash` | `lucide-eye` / `lucide-eye-off` |
| `funnel` | `lucide-funnel` |
| `grid-fill` | `lucide-layout-grid` |
| `house` / `house-door` | `lucide-house` |
| `info` | `lucide-info` |
| `bell-slash` | `lucide-bell-off` |
| `trash` | `lucide-trash-2` |
| `1-circle`..`5-circle` (dinámico) | Paso numérico en insignia circular (sin icono) |

Alternativas consideradas para los pasos 1..5: usar `IBi1Circle` desde Iconify; se descarta para no conservar glifos numéricos de Bootstrap y porque Lucide no tiene `circle-1..5`. La insignia numérica conserva el número y el color del paso.

### 4. Componentes base (`bs-*`) y API de iconos

- Se elimina el componente global `bs-icon` y su registro; `<bs-icon>` estático pasa a `<ILucide...>`, y `<bs-icon :name="...">` dinámico pasa a `<UIcon :name="...">`.
- `bs-btn`, `bs-btn-icon`, `bs-btn-footer`, `bs-dropdown-item` y `bs-toast` conservan sus props `icon`/`iconRight` como **string**, pero el valor pasa a ser una clave `lucide-*` registrada en `UIcon` y el render usa `<UIcon>`. Se mantienen las clases `.icon`/`.icon-right` y los márgenes actuales (`--icon-margin`).
- Se prefieren etiquetas estáticas `<ILucide...>` en iconos fijos que no pasan por props; los props quedan para iconos resueltos en runtime y datos.

Alternativa considerada: sustituir `icon` por slots/componentes en todos los llamadores. Implica tocar decenas de usos con iconos en arrays y `computed`; se rechaza en esta iteración para reducir riesgo, manteniendo la API string.

### 5. Tamaño, alineación y assets reemplazados

- Los SVG de `unplugin-icons` escalan con `font-size` (1em). Los `fs="..."` existentes se migran a `font-size`/clases de tamaño o `width`/`height` explícitos según el caso; se revisa `vertical-align` y los contenedores flex (`btn-icon`, `Statusinfo`, inputs).
- `person.svg`/`lock.svg` en `AuthLogin.vue` → `<ILucideUser>` / `<ILucideLock>` con la clase `.p-icon`; el toggle de contraseña pasa a `<ILucideEye>` / `<ILucideEyeOff>`.
- `search.svg` usado como `background-image` en `SearchControl.vue` y `DestinatarioList.vue` → `<ILucideSearch>` posicionado absolutamente con los paddings actuales.
- `Statusinfo.vue`: `icon_up/warning/down.svg` → `<ILucideArrowUp>` / `<ILucideTriangleAlert>` / `<ILucideArrowDown>` dentro del bloque de icono.
- SVGs inline de `ButtonBack`, `ButtonCollapse`, `ButtonMenu`, `ButtonPgUp`, `ButtonPgDown`, `HeaderUpdateBtn` y `MonthPicker` se sustituyen por iconos Lucide equivalentes (`ArrowLeft`, `ChevronRight`, `Menu`, `ChevronUp`, `ChevronDown`, `RefreshCw`, `CalendarCheck`).
- Se conservan `dar.png` y `user.png`.

### 6. Retirada de Bootstrap Icons

Cuando ya no queden referencias `bi-` en componentes/vistas/CSS, se elimina `src/components/bootstrap/icons/bootstrap-icons-1.11.3/` (CSS, JSON, fuentes woff/woff2 y sprite SVG), `Icon.vue` y la importación/registro correspondientes.

## Risks / Trade-offs

- [Diferencias visuales de trazo/geometría entre Bootstrap Icons y Lucide] → Revisar visualmente login, botones, menús, filtros, tablas y estados; ajustar tamaño/alineación con CSS.
- [Regresiones de tamaño/alineación al pasar de fuente a SVG] → Migrar `fs` a `font-size`/dimensiones explícitas, mantener flex en botones y verificar en escritorio y móvil.
- [Mapa `UIcon` incompleto para nombres dinámicos] → Registrar todas las claves usadas por datos/nav y mantener el warning de desarrollo; buscar restos de `bi-` y de nombres antiguos antes de cerrar.
- [`autoInstall: true` en entornos corporativos/offline] → `@iconify/json` queda instalado como devDependency; verificar `npm run build` en el entorno real. Si hay problemas de red, se puede desactivar `autoInstall` sin cambiar el enfoque.
- [Iconos numéricos de asistente sin equivalente Lucide] → Reemplazar por insignia con número manteniendo color/posición; validar que no cambie el flujo de pasos.

## Migration Plan

1. Instalar dependencias y configurar Vite/`UIcon`.
2. Migrar componentes base (`bs-*`) y eliminar `bs-icon`/fuente al final.
3. Migrar navegación, datos, vistas, SVGs inline y assets de icono.
4. Eliminar la carpeta vendorizada de Bootstrap Icons.
5. Verificar con `npm run build`, búsqueda de restos `bi-`/`<bs-icon` y revisión visual de las pantallas afectadas. Rollback: revertir el cambio de git; no hay migración de datos ni cambios de backend.

## Open Questions

Ninguna pendiente que afecte el enfoque o las tareas.
