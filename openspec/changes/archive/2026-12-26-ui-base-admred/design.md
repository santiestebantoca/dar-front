# Design

## Context

Ver `proposal.md` para la motivación. El estado actual relevante es:

- La capa de datos está migrada (fase 3): `src/api/*`, `src/stores/<dominio>/`, Pinia Colada y router con hooks de sesión. La UI sigue siendo la de las fases 1/2: 229 archivos `.vue` (solo `App.vue` tiene `lang="ts"`), 106 vistas usan etiquetas `bs-*`/`app-*`, y 54 componentes legacy viven en `src/components/bootstrap` con 6 layouts en `src/components/app/layout`.
- `App.vue` monta `AppSnackbar` y `AppLoading`, provee `app:loading` y registra `useErroresGlobalesToast()`. `main.ts` registra globalmente los plugins legacy `components/bootstrap` y `components/app`.
- 18 archivos usan `src/stores/snackbar.js`; 20 vistas inyectan `app:loading` y varias más usan `useCargaGlobal`/`conCargaGlobal`. El cliente axios ya contabiliza las peticiones activas en `useActividadRed` y el router ya tiene los hooks de sesión.
- `admred` es la referencia: `components/layout/*` en TS (`Layout`, `Header`, `Footer`, `PageContainer`, `Page`, `Drawer`), `components/commons/*` (`BarraProgreso`, `IndicadorCarga`, `BotonEnvio`, `TablePagination`, `TablaEsqueleto`), `BFormButtons`, `BSearchInput`, `UserMenu`, `AcercaDe`, layouts `AuthLayout`, `MainLayout` y `AltLayout`, y `App.vue`/`main.ts` con `BarraProgreso` y toasts BVN.
- `src/assets/css` ya tiene la base de `admred`; `_legacy-dar.scss` conserva reglas propias (`data-box`, `bg-light-*`, transiciones) que aún usan vistas de dominio. `src/assets/css/_tokens.scss`, `_utilities.scss` y `_overrides.scss` son casi idénticos a los de `admred`.
- Restricciones: sin dependencias nuevas, sin tests automatizados (verificación con `npm run typecheck`, `npm run lint`, `npm run build`, `npm run build_dar` y prueba manual con el backend levantado), no portar `BModalPlus`/`BModalNext` ni funcionalidades no usadas de `admred`. La verificación manual detectó que `rest.require_login_destinatario` consultaba un atributo `destinatario` inexistente en el `Row` de sesión del destinatario; se corrigió puntualmente en `applications/dar/modules/rest.py` usando la ausencia de `username` como marca de sesión de destinatario, coherente con `controllers/auth.py` y `require_admin`, sin cambiar contratos ni `controllers/api.py`.

## Goals / Non-Goals

**Goals:**

- Dejar el shell, los layouts y las pantallas de autenticación sobre BootstrapVueNext y la base de `admred`, en TypeScript y sin los componentes `app-*`.
- Eliminar la infraestructura legacy de notificaciones y carga global (`AppSnackbar`, `AppLoading`, `stores/snackbar.js`, `useCargaGlobal`, contador `app:loading`) y unificar los avisos en los toasts de `useNotificaciones` y la actividad en `BarraProgreso`.
- Incorporar los componentes comunes de `admred` acordados para esta fase, sin arrastrar los que no se usan en `dar`.
- Mantener la aplicación operativa durante la transición: las plantillas de dominio aún no migradas siguen funcionando con el plugin `bs-*` temporal y los puntos de montaje existentes.

**Non-Goals:**

- Migrar las plantillas de dominio de administración, buzón, despachador, dashboard o sus filtros/tarjetas a `BForm*`/`BTable`/`BPopover`; esas vistas conservan `bs-*` en esta fase.
- Eliminar `src/components/bootstrap` ni retirar por completo `_legacy-dar.scss`; solo se podan reglas sin consumidores.
- Cambiar textos visibles, flujos funcionales, contratos de API, reglas de sesión o claves de `localStorage`.
- Rediseñar la identidad visual de `dar` más allá de la base de `admred`/BVN.

## Decisions

### 1. Layouts portados de `admred` con importaciones explícitas

- Se crea `src/components/layout/` con versiones TypeScript de `Layout`, `Header`, `Footer`, `PageContainer`, `Page` y `Drawer` tomadas de `admred`, adaptadas al alias `@/` y a los tipos del proyecto.
- Se crean `src/layouts/AuthLayout.vue`, `MainLayout.vue` y `AltLayout.vue` con slots con nombre (`header-content`, `drawer-content`, `page-content`) siguiendo `admred`, reutilizando `#app-footer-content` en el footer para no romper los `Teleport` existentes. Los envoltorios de módulo (`AdminIndex`, `DashboardIndex`, `DespachadorIndex`, `BuzonIndex`, `AuthIndex`, `AppIndex`) usan estos layouts mediante importaciones explícitas con alias (`AppLayout`, `AppHeader`, etc.) para evitar colisiones con componentes auto-importados de nombre genérico (`Header`, `Footer`, `Page`).
- El `Drawer` usa `BOffcanvas` con el id `drawer-{side}` y los mismos breakpoints que `admred` (fijo en escritorio, offcanvas en móvil), conservando la apertura con `v-b-toggle.drawer-left` y el `v-slot="{ down/up }"` que esperan los contenidos de los menús laterales.
- Se preservan los puntos de montaje existentes: `#app-footer-content` (vistas de despachador, buzón y personificación), `#despachador-status` (controles de actualización de despacho), `#buzon-header-bottom` (acciones/orden de reportes) y `#app-header-actions` donde corresponda.
- Alternativa descartada: adaptar los `components/app/layout` legacy a TS. Arrastrarían el acoplamiento a `bs-*` y no seguirían el patrón `layout` de `admred`; portar los de `admred` permite retirar `components/app` en esta fase.

### 2. `App.vue`, `main.ts` y shell sin Snackbar/Loading legacy

- `App.vue` queda con `<BApp :defaults="defaults">`, `<BarraProgreso />`, `AppPresentation`, `<RouterView />` y `AppIdle` (solo en escritorio, como hoy), conservando los `provide('app:mobile')` y `provide('app:xlDown')` y `useErroresGlobalesToast()`. Desaparecen `AppSnackbar`, `AppLoading`, `provide('app:loading')` y el contador local `loading`.
- `AppPresentation` se migra a TS y conserva la duración de 2 segundos que exige `app/shell` (no se copian los 3 segundos de `admred`). `AppIdle` se porta de `admred` a TS con `BOverlay` para la advertencia, manteniendo el temporizador de 15 minutos, la actividad por eventos y `lastServerAccess`, y el montaje únicamente en escritorio.
- `main.ts` deja de registrar `components/app` y conserva temporalmente `components/bootstrap` mientras queden plantillas de dominio con `bs-*`. El plugin de seguridad (`app.use(createBootstrap())`), `PiniaColada`, `VueTippy` y los demás plugins no cambian.
- `BarraProgreso` se porta tal cual el patrón de `admred` (retardo de aparición, duración mínima, avance asintótico, hooks del router y `useActividadRed`), sin bloquear la interacción ni usar `app:loading`.
- Alternativa descartada: mantener `AppLoading` y el contador manual mientras se migran las vistas de dominio. Obligaría a tocar dos veces las mismas vistas y mantendría el backdrop bloqueante y los `loading++` dispersos.

### 3. Notificaciones con `useNotificaciones`

- Todos los usos de `snackbar.add(...)` pasan a `useNotificaciones()`: mensajes de éxito a `exito`, errores a `error`, avisos a `aviso` y mensajes informativos a `info`. Se conservan literalmente los textos y los flujos de navegación asociados; los iconos/colores del snackbar legacy se traducen a la variante del toast.
- En el login, las credenciales inválidas se muestran inline con el patrón de `admred` (`BAlert` o `BFormGroup` con feedback) según exige `app/shell`, sin toast global ni redirección. El resto de mensajes de login (`Descargar`, `Contactos`, `Información`) se migran a `BModal` y `BButton`.
- Se eliminan `src/views/app/AppSnackbar.vue`, `src/stores/snackbar.js` y cualquier importación a `@/stores/snackbar`. No se toca el manejo global de errores HTTP de `src/api/client`/`useErroresGlobalesToast`.
- Alternativa descartada: crear un store de toasts propio. `useNotificaciones` ya existe y es el patrón de `admred`; usa `useToast` de BVN y evita duplicar el orquestador.

### 4. Carga global automática y limpieza de `app:loading`

- Se eliminan `AppLoading.vue`, `useCargaGlobal.ts`, los `inject('app:loading')` y los incrementos/decrementos manuales de `loading`. La barra superior refleja automáticamente las peticiones contabilizadas por los interceptores de `src/api/client` y las navegaciones del router.
- Los estados locales de envío/guardado que controlan botones (`sending`, `disabled`, etc.) se conservan si son parte de la UX (evitar doble clic); solo se retira su vínculo con el contador global. Las mutaciones que antes dependían de `loading` para cerrar o deshabilitar se revisan para mantener el mismo comportamiento.
- `BotonEnvio` de `admred` queda disponible como componente común para los formularios que se migren en esta y futuras fases.
- Alternativa descartada: mantener el contador global y conectarlo a `BarraProgreso`. Duplicaría la fuente de verdad con `useActividadRed` y dejaría código manual en las vistas.

### 5. Componentes comunes y pantallas del shell

- Se portan a `src/components/commons/` los componentes acordados: `BarraProgreso.vue`, `IndicadorCarga.vue`, `BotonEnvio.vue`, `TablePagination.vue`, `TablaEsqueleto.vue`, `bootstrap-vue-next/BFormButtons.vue` y `bootstrap-vue-next/BSearchInput.vue`. Los componentes de tabla/paginación que aún no use el shell quedan listos para los cambios por módulo; no se adaptan ni copian `BModalPlus`, `BModalNext` ni funcionalidades de dominio de `admred`.
- `UserMenu`/`AcercaDe` se portan a `src/components/features/` si el shell los consume; el menú de usuario de `dar` conserva nombre, username, alerta "Personificado", "Cerrar sesión" y "Personificar" según permisos, igual que `src/views/app/widgets/user/{Dropdown,Dialog}.vue`.
- Se migran a TS + BVN las vistas del shell y auth: `AppIndex`, `AppHeader`, widgets de usuario/home, `AppInfo`, `AuthIndex`, `AuthLogin`, `Descargar`, `Contactos`, `AuthLogout`, `AuthExpired`, `AuthUnauthorized`, `NotFound`, las vistas y componentes de personificación (`AuthImpersonate`, `ImpersonateSearch`, `ImpersonateUsers`, `ImpersonateUser`) y los envoltorios de layout de módulos con sus cabeceras/breadcrumbs (`AdminIndex`, `IndexDrawer`, `DashboardIndex`, `Dashboard IndexDrawer`, `DespachadorIndex`, `Despachador/Breadcrumb`, `BuzonIndex`, `Buzon/Breadcrumb`). Los diálogos de ruta (`Descargar`, `Contactos`, `AppInfo`, usuario, etc.) pasan a `BModal` conservando `@hidden`/`v-model` y los callbacks de navegación.
- Las pantallas de login conservan el interruptor "Buzón del destinatario" persistido en `dar_views_auth_login_type`, los campos, validaciones, props de navegación y accesos del login.
- Alternativa descartada: migrar solo `App.vue` y dejar las vistas de auth con `bs-*`. Seguirían dependiendo de componentes que no son `admred`, y las pantallas de login son la puerta de entrada del shell.

### 6. Convivencia con `bs-*` y estilos

- `src/components/bootstrap` y su registro global permanecen hasta la fase de migración de plantillas de dominio. Las vistas del shell y auth migradas no deben contener etiquetas `bs-*` ni `app-*`; las vistas de dominio pueden seguir usándolas.
- `components.d.ts` se regenera con el build y se versiona como hasta ahora; se comprueba que incluye los componentes BVN/layout nuevos y ya no declara los `components/app` eliminados.
- `_legacy-dar.scss` se conserva con las reglas aún consumidas por vistas de dominio (`data-box`, `bg-light-*`, `table-light-*`, transiciones, etc.); se podan las que dejen de tener consumidores tras migrar el shell. Se incorporan a `_overrides.scss`/`_utilities.scss` solo las reglas comunes de `admred` que necesiten los componentes BVN portados (por ejemplo, ajustes de `BModal`/`BForm`), evitando copiar estilos de dominio de `admred`.

## Risks / Trade-offs

- **`BModal` cambia el ciclo de vida de los diálogos de ruta** → revisar cada diálogo migrado para que cerrar/ocultar invoque `back`/`cancel` una sola vez y que `full`, `fullSmDown`, `lg`, `scrollable` se traduzcan correctamente a las props de `BModal`. Probar cada ruta de diálogo con backend levantado.
- **El `Drawer` con `BOffcanvas` y breakpoints puede comportarse distinto en móvil/escritorio** → conservar los IDs `drawer-left`/`drawer-right`, el `v-b-toggle` y el slot `{ up, down }`; verificar Administración y Dashboard en anchos de escritorio y móvil.
- **Pérdida de mensajes o cambios de variante al migrar el snackbar** → mapear cada `snackbar.add` existente revisando color/texto y conservar los literales; comprobar los flujos de alta/edición/eliminación, despacho manual, buzón y login.
- **Eliminar `app:loading` sin quitar dependencias funcionales** → inventariar los 20 `inject('app:loading')` y usos de `useCargaGlobal`; retirar solo el contador global y conservar estados locales de envío. Verificar que la barra superior aparece en peticiones y navegaciones y que no bloquea clics.
- **Colisión de nombres auto-importados de layout** → usar importaciones explícitas con alias en layouts y vistas; verificar `npm run build` y `vue-tsc` tras regenerar `components.d.ts`.
- **Regresiones por convivencia de plugins** → mantener `components/bootstrap` registrado solo mientras existan `bs-*`; no eliminar `components/app` hasta que no queden etiquetas `app-*` (`rg "<app-" src` vacío). Revisar `main.ts` y `App.vue` con cuidado.
- **Estilos faltantes en BVN** → conservar `_legacy-dar.scss` mientras haya consumidores y contrastar visualmente login, shell, menús y diálogos con la base actual; no eliminar clases globales usadas por vistas de dominio.

## Migration Plan

1. **Base de componentes**: portar `components/layout/*`, layouts de página, `components/commons/*` y `BFormButtons`/`BSearchInput`; ajustar CSS común necesario y regenerar `components.d.ts`. Verificar con `npm run typecheck`.
2. **Shell**: migrar `App.vue`, `main.ts`, `AppPresentation`, `AppIdle`; retirar `AppSnackbar`/`AppLoading` del árbol y registrar `BarraProgreso`. Eliminar `useCargaGlobal`, `app:loading`, `stores/snackbar.js` y migrar los 18 consumidores de snackbar a `useNotificaciones` y los consumidores de carga manual. Verificar que la app monta y las vistas legacy de dominio siguen operativas.
3. **Layouts de módulo y auth**: migrar `AdminIndex`/`IndexDrawer`, `DashboardIndex`/`IndexDrawer`, `DespachadorIndex`/`Breadcrumb`, `BuzonIndex`/`Breadcrumb`, `AuthIndex`, `AppIndex`, `AppHeader`, `AppInfo`, widgets de usuario y pantallas de auth/personificación/404 a BVN + TS; eliminar `src/components/app` y su plugin. Verificar que no quedan `app-*` ni `bs-*` en shell/auth.
4. **Limpieza y verificación**: podar imports y reglas CSS sin consumidores; comprobar `rg` de `snackbar`, `app:loading`, `useCargaGlobal`, `components/app`, `components/bootstrap` (solo permitido en dominio); ejecutar `npm run typecheck`, `npm run lint`, `npm run build` y `npm run build_dar`; con backend local, probar login de usuario/destinatario, credenciales inválidas, descargar/contactos/información, cabecera y menú de usuario por rol, personificación, logout/expiración, notificaciones de éxito/error, barra de progreso no bloqueante y navegación de Admin/Dashboard/Despachador/Buzón.

Rollback: revertir los archivos del shell/layouts/auth y restaurar temporalmente los plugins legacy en `main.ts`/`App.vue`; no hay cambios de backend, datos ni esquema, y las claves de `localStorage` existentes se conservan.
