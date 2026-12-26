# Design

## Context

Ver `proposal.md` para la motivación. Estado actual relevante:

- Backend `D:\proyectos\web2py\applications\dar` ya implementó la fase 1: contrato uniforme, `modules/rest.py`, DTO con nombre y errores 401/403/404/405/422.
- Frontend `dar`: 229 componentes `.vue`, 26 stores JS que importan `src/stores/axios.js`, router hash en `src/router/index.js`, `main.js` registra globalmente `src/components/bootstrap/index.js` (`bs-*`) y `src/components/app/index.js` (`app-*`), y `App.vue` monta `AppPresentation`, `AppIdle`, `AppSnackbar` y `AppLoading`.
- `src/assets/main.scss` compila Bootstrap 5.3 con variables SCSS propias y añade reglas de `dar` (`data-box`, transiciones, `.bg-light-1`, etc.).
- El backend modernizado ya rompe los listados/mutaciones actuales hasta que se migre la capa de datos (fase 3). Esta fase no pretende restaurar esa funcionalidad, solo dejar la base técnica y de shell lista.
- `admred` (`D:\proyectos\vue-bs\admred`) es la referencia: `main.ts` con Pinia Colada/persistencia/BVN/VueTippy, `App.vue` con `BApp`, capas SCSS, `api/client`, `useActividadRed`, `useNotificaciones`, `useErroresGlobalesToast`, `lib/query-keys.ts`, `tsconfig.json` y `eslint.config.js`.

## Goals / Non-Goals

**Goals:**

- Dejar el tooling TypeScript/ESLint, dependencias actualizadas, Vite, `main.ts`, `App.vue`, estilos base, tipos comunes, cliente HTTP y query keys listos para la fase de datos y la de UI.
- Hacer que el nuevo cliente HTTP sea el único cliente activo sin reescribir aún los 26 stores de dominio.
- Mantener compilación (`npm run build`), typecheck y lint en verde, y conservar la navegación, login, inactividad y componentes legacy existentes.

**Non-Goals:**

- Migrar vistas, componentes `bs-*`/`app-*`, layouts ni formularios a BootstrapVueNext.
- Crear los módulos `src/api/*` por dominio ni migrar los 29 stores a Pinia Colada.
- Definir los DTO de dominio de `src/types` (se harán en fase 3 a partir de los controladores/DTO del backend).
- Retirar `AppSnackbar`, `AppLoading`, `stores/snackbar.js`, `components/bootstrap` o `components/app`.
- Cambiar backend, endpoints, `controllers/api.py` o integraciones externas.

## Decisions

### 1. Fachada legacy sobre el nuevo cliente axios

El nuevo cliente vive en `src/api/client/` (`client.ts`, `errors.ts`, `index.ts`) y expone `api`, `events` (mitt), `lastServerAccess` (`shallowRef`) e `initAxiosInterceptors()` (no-op por compatibilidad). `src/stores/axios.js` se reduce a reexportar `api` como export por defecto, de modo que los 26 stores actuales siguen usando `.get/.post/.put/.delete` y `res.data` sin cambios.

- La configuración pasa a ser la de `admred`: `withCredentials`, `baseURL = VITE_API_URL`, timeout de 120 s, `X-Requested-With: XMLHttpRequest`, `paramsSerializer: { indexes: null }` y creación mediante `axios.create`.
- El interceptor de respuesta ya no añade mensajes al snackbar legacy; traduce los errores a clases tipadas (`NetworkError`, `AuthenticationError`, `AuthorizationError`, `NotFoundError`, `ValidationError`, `ServerError`, `ApiError`), alimenta el contador de actividad y emite eventos para notificaciones y redirecciones.
- `AppIdle.vue` deja de observar `useHttpStore().lastServerAccess` y observa `lastServerAccess` del nuevo cliente. `src/stores/http.js` queda sin consumidores y se elimina. `src/stores/snackbar.js` se conserva porque 31 archivos lo usan para mensajes manuales y de éxito.
- Alternativa descartada: mantener el axios antiguo y dejar el nuevo cliente inactivo hasta la fase 3. Duplicaría configuración/interceptores y dejaría la base sin probar; la fachada mantiene compatibilidad con los stores y ejercita el cliente desde ya.

### 2. Notificaciones y manejo de errores globales

Se portan `src/constants/errorMessages.ts`, `src/composables/useNotificaciones.ts` y `src/composables/useErroresGlobalesToast.ts` de `admred`, adaptados a los mensajes del contrato de `dar`.

- `App.vue` invoca `useErroresGlobalesToast()` y envuelve la app en `BApp` con los defaults de `admred` (`BModal` scrollable, `BPopover` delay, `BToast` sin progreso). Los toasts se muestran abajo al centro con duraciones por severidad y deduplicación temporal.
- Errores de red/HTTP (403/404/5xx, fallo de conexión, timeout) generan toast global con mensaje localizado. 422 no genera toast: se rechaza `ValidationError` con `errors` para que el formulario los muestre. El error de `POST /auth/login` tampoco genera toast ni redirección; el login actual conserva su mensaje inline.
- 401 fuera de `/auth/login` emite `unauthorized`, muestra toast de sesión expirada y `main.ts` navega a `auth-login` con `next` igual a la ruta actual, salvo que ya se esté en login. Se mantiene el mismo comportamiento para `GET /auth/login` sin sesión según la lógica de `admred`.
- Alternativa descartada: seguir usando el snackbar legacy para errores HTTP. No permite distinguir 401/403/422 ni evita duplicados, y contradice el manejo de errores tipado de la fase de datos.

### 3. Tipos base

Se crean tipos comunes en `src/types/api.ts` y `src/types/backend.ts`; `src/types/models.ts` y los DTO de dominio se dejan para la fase 3.

- `api.ts`: `Id`, `MetaListado`, `MetaPaginada`, `ListResponse<T>`, `PaginatedResponse<T>`, `PaginacionParams`, `BusquedaParams`, `ErroresDeValidacion` (`Record<string, string[]>` según el 422 del backend), `ValidationErrorPayload`, `ApiErrorPayload`, `CreatedResponse`, `UpdatedResponse` y `DeletedResponse`.
- `backend.ts`: `Fecha`, `FechaHora`, `FirmaRow` y convención documentada de nulos/fechas de web2py.
- Se añade `src/types/unplugin-icons.d.ts` para `~icons/*` y `src/vite-env.d.ts` con referencia a `vite/client`, necesarios para `vue-tsc` con los imports de iconos existentes.
- Alternativa descartada: copiar ya `backend.ts`/`models.ts` completos de `admred`. Sus tablas y DTO son de otro dominio y en `dar` deben derivarse de la fase 1 en la fase 3.

### 4. Tooling TypeScript y ESLint

- `tsconfig.json` sigue el modelo de `admred`: `target` ES2020, `module` ESNext, `moduleResolution: bundler`, `allowJs: true`, `checkJs: false`, `noEmit`, `isolatedModules`, `strict: false`, `noImplicitAny: false`, alias `@/*` y `types: ["vite/client"]`; incluye `src/**/*` y `components.d.ts`. Así el código JS/Vue existente compila mientras los archivos nuevos se escriben en TS.
- `tsconfig.node.json` cubre `vite.config.ts` con `types: ["node"]`, `noEmit: true`, sin referencias de proyecto que generen `vite.config.js`/`.d.ts`. Script `typecheck`: `vue-tsc --noEmit` y `tsc -p tsconfig.node.json --noEmit`.
- `eslint.config.js` es configuración plana con `eslint-plugin-vue`, parser de Vue y parser de TypeScript, sin reglas de estilo estrictas (solo `flat/base`) para no tocar los 229 archivos existentes; ignora `dist`, `node_modules`, `components.d.ts` y artefactos generados. Script `lint`: `eslint .`.
- Alternativa descartada: `strict: true` y lint estricto desde el inicio. Obligarían a reescribir código JS fuera del alcance de esta fase.

### 5. Vite, dependencias y versión de Vue Router

- `vite.config.js` se migra a `vite.config.ts`. Se añade `BootstrapVueNextResolver()` a los resolvers de `Components`, se mantiene `IconsResolver()` e `Icons` con Lucide, `vite-plugin-mkcert`, el alias `@`, y las configuraciones base de `build_dar` (`--base=/dar/static/`). `Components({ dts: true })` genera `components.d.ts` en la raíz, que se versiona como en `admred` y se incluye en `tsconfig.json`. No se cambia la estrategia de `.env`/proxy directo a `VITE_API_URL` de `dar`.
- Dependencias nuevas: `bootstrap-vue-next`, `vue-tippy`, `@pinia/colada`, `@pinia/colada-plugin-auto-refetch`, `pinia-plugin-persistedstate` y `mitt`. Se actualizan Vue (3.5), Pinia (4.x), Bootstrap (5.3.8), axios (1.x), `@vueuse/core` (15.x), Vite (8.x), TypeScript (6.x), Sass, ESLint y plugins de iconos/componentes a versiones actuales compatibles, usando las de `admred` como referencia. Se conservan `chart.js`, `vue-chartjs`, `vanillajs-datepicker`, `@tidyjs/tidy` y `@popperjs/core` actualizados dentro de su compatibilidad.
- `vue-router` se mantiene en la última 4.x: el router actual de `dar` está en JS y la migración a v5 no aporta nada a esta fase; se evaluará en una fase posterior. `Pinia` sí sube a 4.x porque `@pinia/colada` y `pinia-plugin-persistedstate` se preparan para la fase 3.
- Alternativa descartada: copiar exactamente las versiones de `admred`, incluida `vue-router` 5.x, o crear un `tsconfig.node.json` con emisión de artefactos como el de `admred`. Se evita arrastrar cambios ajenos y archivos generados.

### 6. `main.ts` y `App.vue` con convivencia legacy

- `index.html` apunta a `/src/main.ts`. `main.ts` importa el nuevo CSS base (`@/assets/css/main.scss`, `bootstrap/dist/css/bootstrap.css`, `bootstrap-vue-next/dist/bootstrap-vue-next.css`, `tippy.js/dist/tippy.css`, `tippy.js/themes/light.css`), crea Pinia con `piniaPluginPersistedstate`, registra `PiniaColada` con `PiniaColadaAutoRefetch`, instala el router, `createBootstrap()`, `VueTippy` con los defaults de `admred` y mantiene los plugins globales legacy `bootstrap` y `appComponents`. También registra el listener de `events` para `unauthorized` y el mapeo de `next`.
- `App.vue` pasa a `<script setup lang="ts">`, conserva `AppPresentation`, `AppIdle`, `AppSnackbar` y `AppLoading` (legacy), los `provide` (`app:xlDown`, `app:mobile`, `app:loading`) y añade `<BApp :defaults="defaults">` y `useErroresGlobalesToast()`. El `BApp` debe envolver la presentación, el router-view, los modales/toasts y los componentes existentes.
- `AppIdle` mantiene timeout/warning y su comportamiento; solo cambia la fuente de `lastServerAccess`. El login, el router y los guards no se modifican en esta fase.
- Alternativa descartada: retirar ya `AppSnackbar`/`AppLoading` y los plugins globales. Rompería 37 usos de `app:loading`, 31 usos de snackbar y los 424 usos de componentes `bs-*` antes de migrar las vistas.

### 7. Estilos admred con capa legacy de dar

Se crea `src/assets/css/` con las capas comunes de `admred`: `main.scss`, `_tokens.scss`, `_overrides.scss`, `_utilities.scss`, `_utilities-button-layer.scss`, `_utilities-margin-layer.scss`, `_utilities-box-layer.scss` y `_density.scss`. Se omiten reglas de dominio de `admred` no usadas en `dar` (por ejemplo `.estado-badge` de solicitudes).

- Las reglas propias de `dar` que hoy están en `src/assets/main.scss` se mueven a `src/assets/css/_legacy-dar.scss` (importado por `main.scss`): transiciones `fade*`, `data-box.css`, `.bg-light-1/2`, `.table-light-1/2`, utilidades heredadas y ajustes de `[readonly]`/tooltip que sigan siendo necesarios. El antiguo `src/assets/main.scss` se elimina como entrada.
- Bootstrap deja de compilarse por SCSS con variables propias y se carga como CSS estático (`bootstrap/dist/css/bootstrap.css`) más `bootstrap-vue-next.css`, igual que `admred`; las utilidades que aportaba `$enable-negative-margins` quedan cubiertas por `_utilities-margin-layer.scss`. El datepicker se incluye en la capa SCSS como en `admred`.
- Alternativa descartada: mantener el SCSS de Bootstrap de `dar` y añadir solo capas admred encima. Duplicaría versiones de variables/overrides y dejaría el tema a medio camino entre ambos.

### 8. Query keys y actividad de red

- `src/lib/query-keys.ts` define el árbol de claves con la forma de `admred` (`root`, `listas()`, `lista(filtros)`, `detalles()`, `detalle(id)`) para los dominios reales de `dar`: `auth`, `admin`/catálogos, `usuarios`, `destinatarios`, `zonas`, `buzon` (claves, pendientes, asignaciones, reportes RA/TP), `despachador` (áreas, grupos, destinatarios, historial), `ra` (zonas, centrales, asignaciones, órdenes, reportes, despachados), `tp` (zonas, asignaciones, reportes, despachados), `dashboard`, `info` y `apk`. No se crean hooks de consulta todavía.
- `src/composables/useActividadRed.ts` mantiene el contador global reactivo alimentado por el interceptor de peticiones; el indicador visual (`BarraProgreso`) y el reemplazo del `app:loading` manual quedan para la fase 4.

## Risks / Trade-offs

- **La app sigue sin funcionar contra datos reales hasta la fase 3**: la fase 2 no migra listados ni mutaciones al nuevo contrato. Mitigación: mantener los cambios en la misma rama, no desplegar hasta completar la fase 3 y limitar las pruebas manuales de esta fase a login, errores HTTP/notificaciones, inactividad y navegación.
- **Cambio de manejo de errores en los stores legacy**: al usar todos el nuevo cliente, los errores ya no muestran `error.message` del snackbar sino toasts localizados, y un 401 fuera del login redirige. Mitigación: conservar el comportamiento inline del login, revisar que los `.catch()` actuales no dependan del mensaje exacto y probar 401/403/404/422 con el backend levantado.
- **Convivencia de estilos y componentes**: los `bs-*` actuales se estilaban con el Bootstrap SCSS de `dar` y ahora reciben Bootstrap 5.3.8 + overrides de `admred`; pueden aparecer diferencias visuales o reglas faltantes. Mitigación: conservar `_legacy-dar.scss` con todas las reglas propias y hacer una revisión visual de las zonas principales antes de cerrar; la limpieza definitiva es de la fase 4.
- **Resolución automática de componentes y colisión con `bs-*`**: `unplugin-vue-components` podría intentar resolver nombres existentes. El resolver de BVN busca nombres exactos de su catálogo y los tags actuales usan prefijo `bs-`/`app-`, pero debe comprobarse en build que no se reescriben ni duplican componentes legacy; si hay choque, se restringe el resolver o se añaden alias.
- **Actualizaciones mayores** (Pinia 4, VueUse 15, Vite 8, TS 6, ESLint 10): aunque el código JS se mantiene con `allowJs`, algunas APIs podrían cambiar. Mitigación: actualizar por grupos, ejecutar build/typecheck/lint y smoke manual; si una actualización rompe código existente fuera del alcance, fijar la última versión compatible y documentarlo en la tarea.
- **Doble notificación durante la transición**: los mensajes manuales/éxitos siguen usando el snackbar legacy abajo a la izquierda y los errores usan toasts BVN abajo al centro; ambos sistemas conviven hasta la fase 4. Es aceptado temporalmente.
- **`components.d.ts` generado y versionado**: se regenera al añadir componentes en fases posteriores y puede generar ruido en diffs. Mitigación: ignorarlo en ESLint y aceptar su actualización controlada como en `admred`.
- **Sin tests automatizados**: la verificación es `npm run build`, `npm run typecheck`, `npm run lint` y pruebas manuales con web2py levantado. Mitigación: checklist de smoke en tareas.

## Migration Plan

1. Actualizar `package.json`/lockfile y crear la configuración TS/ESLint/Vite y declaraciones de entorno; instalar y comprobar que el proyecto existente compila con `allowJs`.
2. Crear tipos base, cliente HTTP, contador de actividad, mensajes de error, composables de notificación, query keys y estilos admred/legacy.
3. Migrar `main.js` → `main.ts`, actualizar `index.html`, `App.vue`, la fachada `stores/axios.js` y `AppIdle.vue`; retirar `stores/http.js`.
4. Ejecutar `npm run typecheck`, `npm run lint`, `npm run build` y `npm run build_dar`; levantar el backend web2py y hacer smoke manual de login, error 401/403, notificaciones, inactividad, navegación por roles y carga de vistas legacy.
5. Dejar el cambio listo para la fase 3 (capa de datos). Rollback: revertir el commit de frontend; no hay cambios de backend, base de datos ni datos persistentes.
