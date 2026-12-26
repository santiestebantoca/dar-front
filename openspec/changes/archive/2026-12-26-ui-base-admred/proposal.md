# Proposal

## Why

La capa de datos ya está migrada y la aplicación compila, pero el shell y la infraestructura visual siguen usando el sistema legacy de `dar`: layouts `app-*` en JavaScript, `AppSnackbar` y `AppLoading` con contador manual, y componentes `bs-*` propios. Antes de migrar las plantillas de cada módulo a BootstrapVueNext hace falta una base de UI común de `admred` para eliminar las notificaciones y la carga global duplicadas y dejar el shell, la autenticación y los componentes compartidos sobre la arquitectura objetivo.

## What Changes

- Se portan de `admred` los componentes de layout en TypeScript (`Layout`, `Header`, `Footer`, `PageContainer`, `Page`, `Drawer`) a `src/components/layout/` y se migran `App.vue`, `main.ts` y las vistas del shell a BootstrapVueNext; se conservan los puntos de montaje existentes (`#app-footer-content`, `#despachador-status`, `#buzon-header-bottom`, `#app-header-actions`) para no romper vistas aún no migradas.
- Se migran las pantallas de shell y sesión a la base de `admred` con componentes `B*`: presentación inicial, inactividad con overlay de advertencia, cabecera, menú de usuario, información, login, descargas, contactos, logout, expiración, personificación, no autorizado y página no encontrada.
- Se sustituye `AppSnackbar` + `src/stores/snackbar.js` por el sistema de toasts existente (`useNotificaciones`) en todos sus consumidores, conservando los textos visibles; se retira el contador manual `app:loading`, `useCargaGlobal` y `AppLoading`, y la actividad de red pasa a mostrarse con `BarraProgreso` sobre `useActividadRed` sin bloquear la interacción.
- Se portan solo los componentes comunes de `admred` que necesita esta fase (`BarraProgreso`, `IndicadorCarga`, `BotonEnvio`, `TablePagination`, `TablaEsqueleto`, `BFormButtons`, `BSearchInput`, `UserMenu` y `AcercaDe` si se usa). No se portan `BModalPlus`/`BModalNext` ni funcionalidades no usadas de `admred`.
- **BREAKING** visual: el shell, los diálogos de autenticación y los avisos globales pasan al aspecto y comportamiento de BootstrapVueNext/`admred`.
- **Pendiente de fases posteriores**: las plantillas de los módulos de dominio que aún usan `bs-*`/`app-*` mantienen temporalmente el plugin legacy `src/components/bootstrap` y la capa de estilos `_legacy-dar.scss` que sigan necesitando; su migración a `BForm*`/`BTable`/`BModal`/`BPopover`, TypeScript y la eliminación final de lo legacy se abordará en cambios por módulo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `app/shell`: la presentación inicial y el estado de carga global pasan de un contador manual con backdrop bloqueante a una barra de progreso superior automática y no bloqueante basada en la actividad de red y del router.

## Impact

- `src/App.vue` y `src/main.ts` (plugins globales, `BApp`, `BarraProgreso`, retirada de `AppSnackbar`/`AppLoading` y del registro de `components/app`).
- Nuevos `src/components/layout/*` y componentes comunes de `admred` bajo `src/components/commons/*`; eliminación de `src/components/app/*`, `src/views/app/AppSnackbar.vue`, `src/views/app/AppLoading.vue`, `src/stores/snackbar.js`, `src/composables/useCargaGlobal.ts` y helpers que queden sin uso.
- Vistas del shell y autenticación en `src/views/app/*`, `src/views/auth/*`, `src/views/NotFound.vue` y los envoltorios de layout de módulos (`AdminIndex`, `DashboardIndex`, `DespachadorIndex`, `BuzonIndex`, cabeceras/breadcrumbs asociados).
- Scripts de las vistas que usan `snackbar` o `app:loading` pasan a `useNotificaciones` y a la barra automática, sin cambiar textos ni flujos.
- `src/components/bootstrap` se conserva temporalmente para las plantillas de dominio no migradas; no se añaden dependencias nuevas. Como corrección puntual detectada al verificar Buzón, `applications/dar/modules/rest.py` identifica la sesión de destinatario por la ausencia de `username` (igual que `auth.py`) y valida `username` de forma segura en `require_login`, sin tocar `controllers/api.py` ni los contratos.
- Spec `app/shell`.
