# Proposal

## Why

La fase 1 (`modernizar-api-dar`) ya dejó el backend con un contrato REST uniforme (`{ data, meta }`, errores JSON 401/403/404/405, validación 422 y mutaciones con objeto), pero el frontend sigue siendo JavaScript con el cliente axios antiguo, los estilos propios de `dar` y sin la infraestructura de tipos, consultas y notificaciones de `admred`. Antes de adaptar los stores y las vistas al nuevo contrato hace falta una base técnica común sobre la que migrar la capa de datos y la UI sin mezclar ambas tareas.

## What Changes

- Se incorpora el tooling de TypeScript y ESLint de `admred` adaptado a `dar`: `tsconfig.json`, `tsconfig.node.json`, `vue-tsc`, configuración plana de ESLint y scripts `typecheck` y `lint`. El código existente en JS se mantiene compilable con `allowJs` mientras se migra por fases.
- Se actualizan las dependencias a versiones actuales compatibles (Vue, Pinia, vue-router, Bootstrap, axios, `@vueuse/core`, Vite, Sass, etc.) y se añaden las necesarias para la base `admred`: `bootstrap-vue-next`, `vue-tippy`, `@pinia/colada`, `@pinia/colada-plugin-auto-refetch`, `pinia-plugin-persistedstate` y `mitt`.
- Se migra la configuración de Vite para resolver componentes de BootstrapVueNext con `unplugin-vue-components` y generar `components.d.ts`, manteniendo Lucide con `unplugin-icons`, `vite-plugin-mkcert` y los modos/base actuales de `dar`.
- `main.js` pasa a `main.ts` y configura Pinia con persistencia, Pinia Colada, BootstrapVueNext, `vue-tippy`, el router y el nuevo cliente HTTP, conservando temporalmente los plugins globales de componentes `bs-*` y `app-*` existentes.
- `App.vue` pasa a `BApp` con los valores por defecto de `admred` y registra el manejo global de errores HTTP mediante toasts de BootstrapVueNext; se conservan `AppPresentation`, `AppIdle`, `AppSnackbar` y `AppLoading` hasta que las vistas se migren en fases posteriores.
- Se crea la arquitectura de estilos de `admred` en `src/assets/css/` (tokens, utilidades, overrides, densidad y estilos comunes) cargada junto a Bootstrap y BootstrapVueNext; las reglas propias de `dar` (transiciones, `data-box`, utilidades de color de tablas, etc.) se conservan en una capa legacy temporal. No se portan reglas de dominio de `admred` no usadas en `dar`.
- Se crean los tipos base (`src/types/api.ts` y `src/types/backend.ts`) con envoltorios de listado, paginación, respuestas de mutación, errores y primitivas de fechas/firmas; los tipos de dominio completos se elaboran en la fase de datos.
- Se crea el cliente HTTP tipado en `src/api/client/` con instancia axios, clases de error, interceptor global, contador de peticiones (`useActividadRed`), mensajes de error y notificaciones (`useNotificaciones`, `useErroresGlobalesToast`), más `src/lib/query-keys.ts` con las claves de consulta de los dominios de `dar`.
- `src/stores/axios.js` pasa a ser una fachada delgada sobre el nuevo cliente para que los 26 stores actuales sigan funcionando sin cambios; `AppIdle` pasa a observar `lastServerAccess` del nuevo cliente. Los stores de dominio se migrarán a Pinia Colada en la fase 3.
- **BREAKING** visual: la aplicación adopta la base de estilos de `admred` (Bootstrap 5.3.8 + BootstrapVueNext), por lo que pueden apreciarse cambios de aspecto antes de terminar la migración de componentes.
- No cambia el contrato del backend, no se modifica `controllers/api.py` ni las integraciones externas, no se migran todavía las vistas ni los stores de dominio y no se eliminan aún los componentes `bs-*` ni el snackbar/loading legacy.

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `app/shell`: cambia la configuración común de las peticiones HTTP (instancia axios tipada, tiempo límite, serialización de parámetros, contador de actividad y errores tipados) y el manejo global de errores/notificaciones mediante toasts de BootstrapVueNext, con redirección en 401 distintos del login.

## Impact

- `package.json`, `package-lock.json`, `vite.config.*`, `index.html`, `tsconfig*.json`, `eslint.config.js`, `.gitignore`.
- `src/main.js` → `src/main.ts`, `src/App.vue`, `src/stores/axios.js`, `src/views/app/AppIdle.vue`.
- Nuevos: `src/assets/css/`, `src/types/{api,backend}.ts`, `src/api/client/`, `src/composables/{useActividadRed,useNotificaciones,useErroresGlobalesToast}.ts`, `src/constants/errorMessages.ts`, `src/lib/query-keys.ts`, `src/vite-env.d.ts`/`src/types/unplugin-icons.d.ts`.
- Se conserva la convivencia temporal con `src/assets/main.scss` (reglas legacy), `src/components/bootstrap/*`, `src/components/app/*`, `src/stores/snackbar.js` y `src/stores/http.js`.
- Specs: `app/shell`.
- Sin cambios en backend, base de datos ni endpoints.
