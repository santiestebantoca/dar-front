# Tasks

## 1. Dependencias, tooling y Vite

- [x] 1.1 Actualizar `package.json` con las dependencias nuevas (`bootstrap-vue-next`, `vue-tippy`, `@pinia/colada`, `@pinia/colada-plugin-auto-refetch`, `pinia-plugin-persistedstate`, `mitt`), las versiones actualizadas compatibles y los scripts `typecheck` y `lint`; ejecutar `npm install` y verificar que `package-lock.json` se actualiza sin conflictos de peer dependencies.
- [x] 1.2 Crear `tsconfig.json`, `tsconfig.node.json`, `eslint.config.js`, `src/vite-env.d.ts` y `src/types/unplugin-icons.d.ts` siguiendo el diseño; ejecutar `npm run typecheck` y `npm run lint` y verificar que terminan sin errores sobre el código existente con `allowJs`.
- [x] 1.3 Migrar `vite.config.js` a `vite.config.ts` añadiendo `BootstrapVueNextResolver()` a `Components` con `dts: true`, conservando `IconsResolver`, Lucide, mkcert, alias y configuración de build; ejecutar `npm run build` y verificar que compila, que genera `components.d.ts` y que no aparecen artefactos emitidos `vite.config.js`/`vite.config.d.ts`.
- [x] 1.4 Verificar el script `lint` con `eslint .` y comprobar que ignora `dist`, `node_modules`, `components.d.ts` y artefactos generados sin reportar errores en los archivos legacy.

## 2. Tipos base, cliente HTTP y composables

- [x] 2.1 Crear `src/types/api.ts` con `Id`, `MetaListado`, `MetaPaginada`, `ListResponse<T>`, `PaginatedResponse<T>`, `PaginacionParams`, `BusquedaParams`, `ErroresDeValidacion` (`Record<string, string[]>`), `ValidationErrorPayload`, `ApiErrorPayload`, `CreatedResponse`, `UpdatedResponse` y `DeletedResponse`, y `src/types/backend.ts` con `Fecha`, `FechaHora` y `FirmaRow`; verificar con `npm run typecheck` que los tipos compilan sin errores.
- [x] 2.2 Crear `src/constants/errorMessages.ts` y `src/api/client/{client,errors,index}.ts` con la instancia `api` (base `VITE_API_URL`, `withCredentials`, timeout 120 s, `X-Requested-With`, `paramsSerializer: { indexes: null }`), el contador de peticiones, `lastServerAccess`, `events` y las clases de error; verificar con `npm run typecheck` y una llamada manual desde consola del navegador que una petición al backend actualiza `lastServerAccess` y una respuesta 401/403 produce el error tipado correspondiente.
- [x] 2.3 Crear `src/composables/useActividadRed.ts`, `useNotificaciones.ts` y `useErroresGlobalesToast.ts` siguiendo el comportamiento de `admred` (toasts abajo al centro, duraciones por severidad, deduplicación, 422 sin toast, login sin toast ni redirección); verificar con `npm run typecheck` que compilan y revisar que las exportaciones coinciden con el diseño.
- [x] 2.4 Crear `src/lib/query-keys.ts` con el árbol de claves para los dominios de `dar` (`auth`, `admin`, `usuarios`, `destinatarios`, `zonas`, `buzon`, `despachador`, `ra`, `tp`, `dashboard`, `info`, `apk`) con el patrón `root`/`listas`/`lista(filtros)`/`detalles`/`detalle(id)`; verificar con `npm run typecheck` y revisar que los nombres de dominio coinciden con los endpoints definidos en las specs.

## 3. Estilos admred y shell de la aplicación

- [x] 3.1 Crear `src/assets/css/` con las capas comunes de `admred` (`main.scss`, `_tokens.scss`, `_overrides.scss`, `_utilities.scss`, `_utilities-button-layer.scss`, `_utilities-margin-layer.scss`, `_utilities-box-layer.scss`, `_density.scss`) omitiendo reglas de dominio no usadas en `dar`, y mover las reglas propias de `src/assets/main.scss` a `_legacy-dar.scss` (transiciones, `data-box`, `bg-light-1/2`, `table-light-1/2`, ajustes heredados); verificar con `npm run build` que el SCSS compila sin errores una vez importado desde `main.ts`.
- [x] 3.2 Migrar `src/main.js` a `src/main.ts` y actualizar `index.html`: importar el nuevo CSS, Bootstrap y BootstrapVueNext CSS, tippy CSS, configurar Pinia con persistencia, Pinia Colada con auto-refetch, `createBootstrap()`, `VueTippy`, router, plugins legacy `bootstrap` y `appComponents`, y el listener de `unauthorized` con `next`; eliminar el antiguo `src/assets/main.scss` como entrada y verificar con `npm run build` que el bundle resuelve `main.ts`.
- [x] 3.3 Migrar `src/App.vue` a `<script setup lang="ts">` envolviendo la aplicación en `BApp` con los defaults de `admred`, registrando `useErroresGlobalesToast()` y conservando `AppPresentation`, `AppIdle`, `AppSnackbar`, `AppLoading` y los `provide` (`app:xlDown`, `app:mobile`, `app:loading`); verificar con `npm run build`, `npm run typecheck` y una carga en desarrollo que la aplicación monta y las vistas legacy siguen renderizando.

## 4. Convivencia con el cliente y los stores legacy

- [x] 4.1 Convertir `src/stores/axios.js` en fachada del nuevo cliente (export por defecto de `api`) y actualizar `src/views/app/AppIdle.vue` para observar `lastServerAccess` de `@/api/client`; retirar `src/stores/http.js` si queda sin consumidores; verificar con `rg` que los 26 stores siguen importando `./axios` y que no quedan referencias a `useHttpStore`, y que `npm run typecheck`, `npm run lint` y `npm run build` pasan.
- [x] 4.2 Revisar la convivencia de estilos y componentes legacy: ejecutar `npm run dev` con el backend web2py levantado y verificar que login, cabecera, navegación por roles, modales y `bs-*` siguen operativos visualmente con la nueva base CSS; corregir en `_legacy-dar.scss` cualquier regla propia de `dar` que falte.
- [x] 4.3 Con el backend levantado según `AGENTS.md`, verificar manualmente el comportamiento observable del nuevo shell: login correcto, login fallido mostrando "Credenciales no válidas." sin toast global ni redirección, logout, ruta protegida que redirige a `auth-login` con `next`, petición autenticada que devuelve 401 redirige y muestra toast de sesión expirada, error 403/404/red muestra toast localizado sin duplicarse, y una petición exitosa actualiza `lastServerAccess` y reinicia el temporizador de inactividad.

## 5. Integración final

- [x] 5.1 Ejecutar `npm run typecheck`, `npm run lint`, `npm run build` y `npm run build_dar` y verificar que todos terminan sin errores.
- [x] 5.2 Revisar `git diff --stat` y confirmar que solo cambiaron archivos de la base frontend previstos (tooling, Vite, `main.ts`, `App.vue`, estilos, tipos base, `api/client`, composables, query keys, `stores/axios.js`, `AppIdle.vue`), sin migrar vistas ni stores de dominio, sin tocar backend ni `controllers/api.py`.
- [x] 5.3 Ejecutar `node C:\nvm4w\nodejs\node_modules\@fission-ai\openspec\bin\openspec.js validate base-frontend-admred --strict` y corregir cualquier error o advertencia de los artefactos.

## Workflow follow-up

- Archivar el cambio una vez revisada la implementación y comprobado que la fase 3 (capa de datos) es la siguiente.
- Las specs de dominio que aún citan `limit=min,max` y el resto de requisitos de frontend pendientes se actualizarán en las fases 3 y 4.
