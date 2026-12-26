# Design

## Context

Ver `proposal.md` para la motivación. La fase 1 dejó el backend con contrato REST moderno (listados `{ data, meta }`, mutaciones `{ id }`/`{ updated }`/`{ deleted }`, errores `{ message }` y validación 422 `{ errors }`), y la fase 2 dejó en el frontend las bases técnicas: TypeScript, `@pinia/colada`, el cliente `src/api/client` con interceptor de errores globales, los tipos de transporte `src/types/{api,backend}.ts` y el árbol inicial de `src/lib/query-keys.ts`.

Lo que sigue pendiente es la capa de datos de dominio. Hoy:

- 26 stores legacy en `src/stores/*.js` conservan los datos de servidor en refs propias, hacen `axios` directo a través de `src/stores/axios.js` y esperan respuestas `res.data` con tuplas posicionales.
- Las vistas y componentes leen y mutan esos stores desde sus bloques `<script>` (plantillas y componentes visuales no se tocan en esta fase).
- El router, `AppIdle`, login, personificación y menús de usuario usan el store legacy `auth`.
- `src/api/client` ya centraliza la instancia de axios, los eventos de error/401 y el contador de peticiones, pero no existe ningún módulo `src/api/*` de dominio ni hooks de Pinia Colada.
- `useHandleSubmit` en `src/use` sigue esperando los resultados legacy `{ id, errors }`/`{ updated, errors }`, que el backend ya no devuelve.

## Goals / Non-Goals

**Goals:**

- Una sola fuente de verdad para datos de servidor: la caché de Pinia Colada, alimentada por módulos `src/api/*` tipados sobre `src/api/client`.
- Contratos TypeScript completos para los endpoints de `dar`: parámetros y respuestas en `src/types/api.ts`, modelos y payloads de dominio en `src/types/models.ts`, y primitivas de fila en `src/types/backend.ts` cuando aporten valor. Sin `any` en la capa nueva.
- Los `<script>` de las vistas consumen hooks y composables por dominio; ninguna vista llama a `axios` ni importa un store de dominio legacy.
- Errores 422 tratados como errores por campo en los formularios; el resto de errores siguen el flujo global ya existente en `src/api/client` y `useErroresGlobalesToast`.
- Retirar los stores de dominio legacy, `src/stores/axios.js` y cualquier helper de envío que quede sin uso (`useHandleSubmit`) sin tocar componentes visuales legacy, snackbar ni estilos.

**Non-Goals:**

- Cambios de backend, DTO, endpoints o reglas de negocio (fase 1 cerrada).
- Migrar plantillas, `bs-*`/`app-*`, `BTable`/`BForm*`/`BPopover`, estilos, layouts o el sistema de snackbar/loading visual (fase 4).
- Añadir librerías de fetching, validación de formularios o tests automatizados.
- Cambiar claves de `localStorage` existentes ni el comportamiento de negocio descrito en las specs.

## Decisions

### 1. Tres capas con responsabilidades disjuntas

```
vista / componente (scripts)
        │  hooks y composables del dominio
        ▼
src/stores/<dominio>/  (hooks de Pinia Colada + estado local de pantalla)
        │  funciones tipadas
        ▼
src/api/<controlador>.ts  (unwrap de res.data, params, respuestas tipadas)
        │
        ▼
src/api/client  (axios único, interceptores, eventos, actividad de red)
```

- `src/api/client` sigue siendo el único lugar que crea/configura axios. Los módulos de dominio nunca capturan errores para devolver `{}` o `undefined`: propagan la excepción tipada (`ValidationError`, `AuthenticationError`, etc.) para que la mutación/consulta la exponga.
- Los módulos `src/api/*` se agrupan por controlador del backend para que el mapeo contrato-endpoint sea evidente: `auth`, `admin`, `admin-users`, `admin-destinatarios`, `admin-zonas`, `buzon`, `buzon-ra`, `buzon-tp`, `despachador`, `ra`, `tp`, `dashboard`, `info`, `apk`. Cada uno expone un objeto con métodos finos que devuelven `res.data` ya tipado (`getAll`, `getById`, `create`, `update`, `delete` o nombres del dominio como `cerrar`, `despachar`, `silenciar`, `enviarSms`).
- Alternativa descartada: usar llamadas `useQuery({ query: () => axios... })` directamente en las vistas. Se descarta para mantener una única frontera tipada, facilitar el cambio de contrato y evitar que las vistas dependan de axios.

### 2. Tipos derivados de los DTO reales

- `src/types/models.ts` contiene los modelos de dominio que el backend ya devuelve con nombre (detalle de destinatario, usuario, zona; reportes RA/TP; claves de buzón; áreas y destinatarios del despachador; asignaciones; reportes y despachados; filas de dashboard; info/apk) y los payloads de creación/actualización (`*Create`, `*Update`, `CierrePayload`, etc.).
- `src/types/api.ts` contiene los parámetros de consulta por endpoint (paginación, filtros, búsqueda) y las respuestas de listado paginado o no (`PaginatedResponse<T>` / `ListResponse<T>`), reutilizando los envoltorios ya existentes. Se eliminan las suposiciones de tuplas posicionales y de `{ ...errors }` mezclado con el resultado.
- `src/types/backend.ts` solo se amplía con primitivas/filas que realmente ayuden a componer proyecciones; no se duplican los DTO de `models.ts`.
- Las fechas se mantienen como `Fecha`/`FechaHora` (strings serializados por web2py) y los campos opcionales como `null` cuando la base lo permita.
- Alternativa descartada: generar tipos automáticamente desde web2py. El backend no expone un esquema OpenAPI/JSON Schema estable y la generación añadiría una herramienta fuera de alcance; la fuente es `modules/db/dto.py` y los controladores, contrastados contra respuestas reales del servidor.

### 3. Claves de consulta deterministas y jerárquicas

- Se conserva la forma `root -> listas()/detalles()` y `lista(filtros)/detalle(id)` de `src/lib/query-keys.ts`.
- La clave de una lista se construye con los mismos parámetros efectivos que se envían al API: se omiten valores `undefined`, `null` o vacíos y se ordenan las claves, de modo que `{ a: 1, b: 2 }` y `{ b: 2, a: 1 }` compartan caché y no se generen peticiones duplicadas. Para ello se añade un helper interno de normalización en `src/lib/query-keys.ts`.
- Invalidar una lista se hace por prefijo (`listas()`), nunca enumerando claves de filtros concretos; invalidar detalles se hace por `detalles()` o por `detalle(id)` cuando la mutación sea de un registro.
- Las consultas paginadas usan `placeholderData: (previous) => previous` como en `admred` para que la tabla/paginación no parpadee mientras llega la página siguiente.
- Alternativa descartada: claves planas por endpoint. Se pierde la capacidad de invalidar por dominio y de distinguir listado/detalle.

### 4. Hooks de Pinia Colada y estado local por dominio

- Cada dominio tiene su carpeta `src/stores/<dominio>/` con un `index.ts` que reexporta hooks y composables. Se sigue el patrón de `admred`:
  - **Consultas**: `useXQuery(params|id)` con `useQuery`, clave de `queryKeys`, `query` llamando al módulo `src/api/*` y `enabled` cuando corresponda (por ejemplo, detalle solo con id, búsqueda de personificación solo desde 2 caracteres).
  - **Mutaciones**: `useXCreate`, `useXUpdate`, `useXDelete` y mutaciones específicas (bloquear, asociar áreas/grupos, cerrar reporte, despachar, silenciar, enviar SMS, impersonar). Todas usan `useMutation` con el API tipado, `onMutate` cancela consultas afectadas y `onSuccess` invalida listas y detalles del dominio. Los mensajes y la navegación posteriores quedan en la vista que dispara la mutación.
  - **Consulta cacheada de sesión**: `useAuthQuery` usa `queryKeys.auth.user()` con `staleTime: Infinity`; `useLogin` escribe el usuario en la caché con `setQueryData`, `useLogout` lo fija en `null`, `useImpersonate` relanza la aplicación tras el éxito y `useImpersonateQuery` gestiona la búsqueda de usuarios impersonables. El router y los componentes de sesión consumen esos hooks (como en `admred`), dejando de depender de un store mutable.
  - **Estado local de pantalla**: `useXFiltro` y `useXLista` son composables normales (no stores), con `page`, `limit` (10 por defecto en administración; 20 en reportes manuales), reset a página 1 al cambiar filtros/orden con `watch(..., { flush: 'sync' })` y `reset()` al desmontar donde la spec lo exige. Se puede compartir un helper interno para la mecánica de paginación, pero cada dominio expone su composable con los nombres de filtros y campos de su spec.
- Solo se usa un store Pinia clásico para estado de interfaz genuinamente compartido entre vistas: el filtro de grupos de destinatarios del despachador y el `dragstart` de destinatarios. Ese estado no es dato de servidor y no entra en la caché de consultas.
- Alternativa descartada: mantener stores Pinia con refs sincronizadas a mano junto a Pinia Colada. Duplica fuentes de verdad y reintroduce el problema que esta fase elimina.

### 5. Formularios, errores 422 y mensajes

- Las validaciones de cliente existentes (campos obligatorios, etc.) se conservan en cada vista; los textos visibles no cambian.
- Al guardar, la vista ejecuta la mutación (`mutateAsync` o callbacks) y, si el error es `ValidationError`, copia `error.errors` (forma `Record<string, string[]>`) a un mapa de errores por campo para que los inputs lo muestren. El interceptor global no muestra toast para 422, por lo que cada formulario es responsable de mostrar esos errores.
- Los errores de red/servidor/401/403/404 y las redirecciones por 401 siguen gestionándose de forma centralizada en `src/api/client`; las vistas no los duplican.
- Los mensajes de éxito y navegación que las specs exigen ("Registro creado.", "Registro eliminado.", etc.) se emiten en la vista tras la mutación exitosa, usando el sistema de notificación existente en esta fase.
- `useHandleSubmit` se retira cuando los diez formularios que lo usan dejen de importarlo; no se mantiene una capa de compatibilidad para el contrato antiguo.

### 6. Detalles de comportamiento que deben preservarse en los scripts migrados

- **Listados administración** (`admin/users`, `admin/zonas`, `admin/destinatarios`): la consulta envía `page` y `limit` y solo los filtros con valor; el resumen y la limpieza de filtros se calculan a partir de los refs del composable; "Sin Área" limpia y deshabilita territorio/área.
- **Buzón**: la carga de claves se hace con una consulta y se considera bloqueante para renderizar la vista hija hasta que termina con éxito; los folios cerrados en la sesión se mantienen con la misma clave de `localStorage` (`dar_stores_buzon_cierre_claves`) para no perder el comportamiento entre recargas. Los reportes RA/TP se leen como objetos con nombre; las opciones de cierre y los formularios de cierre usan mutaciones del dominio.
- **Despacho manual RA/TP**: la paginación, el orden por defecto (`folio` desc en RA, `id` asc en TP), la búsqueda mapeada a campos del backend, el filtro "Despachados", los contadores del Área y el refresco manual conservando la página se implementan con `useXLista` + `useXQuery`; la lógica de obsolescencia de 60 s de las tarjetas se mantiene en la vista, pero ya no lee datos de un store compartido. Los valores enviados al backend se ajustan a los parámetros de la fase 1 (sin `limit=min,max`).
- **Asignaciones del despachador**: las altas/bajas de asignaciones RA/TP invalidan las consultas de asignaciones y de destinatarios del área; `Zona`, `CentralZona`, `GrupoAsignaciones` y `DestinatariosDialog` dejan de compartir stores mutables y reciben los datos de sus hooks con el `area_id`/zona correspondientes.
- **Dashboard, info y apk**: las consultas de tablas vigiladas, scripts, SMS, info y descarga de APK se migran igualmente a hooks y módulos `src/api/*` aunque no tengan requisitos modificados en esta fase; se valida que las respuestas reales encajen en los tipos.
- **Router y sesión**: `beforeEach` usa `useAuthQuery` y espera a que la sesión deje de estar pendiente (patrón `until` de `vueuse` como en `admred`); `afterEach` de logout usa `useLogout`; `authUser.destinatario` y `authUser.username` mantienen las reglas de redirección existentes. Los eventos `unauthorized` de `src/api/client` siguen apuntando al login.

### 7. Estrategia de retirada de lo legacy

- Migrar por dominios completos (tipos → API → hooks → scripts de vistas), ejecutando `npm run typecheck`, `npm run lint` y `npm run build` entre bloques.
- Al terminar cada dominio, comprobar con `rg` que ningún archivo importa su store legacy y eliminarlo. Al final deben desaparecer los 26 stores de dominio y `src/stores/axios.js`; `src/stores/snackbar.js` permanece hasta la fase 4.
- `src/use/useHandleSubmit.js` y `src/stores/tidy-aux.js` se eliminan si quedan sin consumidores; cualquier utilidad de dominio que aún se use (por ejemplo, filtros de texto) se reubica en el composable del dominio o en `src/lib`.
- No se toca `src/views/app/AppSnackbar.vue`, `AppLoading.vue`, los componentes `bs-*`/`app-*` ni las plantillas de vistas en esta fase.

## Risks / Trade-offs

- **Contratos tipados divergen del backend real** → derivar los tipos de los DTO y controladores de la fase 1, y contrastar cada grupo con peticiones manuales al backend local (`https://localhost:8000/dar`) antes de cerrar el dominio. No usar `any` ni castings amplios para ocultar diferencias.
- **Cambio masivo en scripts de vistas rompe pantallas no cubiertas por las specs modificadas** → inventariar los 26 stores y todos sus importadores con `rg`, migrar por dominio y comprobar cada flujo con backend levantado. El `typecheck` detectará imports/retornos incompatibles, pero la verificación funcional es manual.
- **Errores 422 se pierden o se muestran como toast genérico** → el interceptor ya excluye 422 del toast global; cada formulario migrado debe mapear `ValidationError.errors` a errores por campo. Revisar los 10 formularios que hoy usan `useHandleSubmit` y los formularios de cierre de buzón.
- **Datos obsoletos tras mutaciones** → concentrar la invalidación en los hooks de mutación (listas y detalles del dominio) y cancelar consultas en vuelo en `onMutate`. Verificar alta/edición/eliminación y asociaciones en cada dominio.
- **Duplicación de estado durante la convivencia** → no mantener stores legacy y hooks a la vez en un mismo dominio; migrar todas las vistas que consumen el store antes de borrarlo.
- **Regresiones en paginación/filtros por cambios de estado** → mantener el patrón de reset síncrono de página al cambiar filtros/orden y `placeholderData` para conservar totales mientras carga; probar cambio de página, filtros y actualización manual en RA/TP y administración.
- **Pérdida de estado persistido del usuario** → conservar las claves de `localStorage` existentes (`dar_stores_buzon_cierre_claves`, `dar_views_*`); la migración es de implementación, no de almacenamiento.
- **Dependencia circular entre hooks/imports** → las mutaciones importan solo el API y `queryKeys`; los hooks de consulta de un dominio no importan hooks de otro salvo auth cuando sea imprescindible. El `typecheck` y el `build` detectan ciclos problemáticos.

## Migration Plan

1. **Tipos y claves**: completar `src/types/{models,api,backend}.ts` y normalizar `src/lib/query-keys.ts`; verificar con `npm run typecheck`.
2. **Módulos API**: crear `src/api/*.ts` por controlador sobre `src/api/client` y contrastar cada endpoint contra el backend local.
3. **Autenticación y sesión**: hooks `auth`, migrar router, AppIdle, menús de usuario, login/logout, personificación y `AuthUnauthorized`; eliminar `src/stores/auth.js`.
4. **Administración** (catálogos, users, destinatarios, zonas, dashboard, info, apk): hooks y composables, migrar scripts de vistas y eliminar `admin.js`, `admin-users.js`, `admin-destinatarios.js`, `admin-zonas.js`, `dashboard.js`, `info.js`, `apk.js`.
5. **Buzón**: claves, pendientes, asignaciones, reportes RA/TP, cierre y widgets; eliminar `buzon.js`, `buzon-ra.js`, `buzon-tp.js` y `tidy-aux.js` si queda sin uso.
6. **Despachador y reportes manuales**: áreas, grupos, destinatarios, SMS, asignaciones RA/TP, zonas/centrales, órdenes, reportes y despachados RA/TP; eliminar los stores `despachador*.js`.
7. **Limpieza y verificación final**: borrar `src/stores/axios.js` y `src/use/useHandleSubmit.js` si ya no tienen consumidores; buscar imports restantes a stores legacy y axios fuera de `src/api/client`; ejecutar `npm run typecheck`, `npm run lint`, `npm run build` y `npm run build_dar`; con el backend local levantado, recorrer manualmente los diez dominios de las specs más dashboard, info y apk.

Rollback: cada dominio es un conjunto autocontenido de módulos API, hooks y scripts de vistas; si un dominio falla, se puede revertir ese conjunto antes de eliminar su store legacy. La fase no modifica backend ni esquema de datos, por lo que no hay migración de datos ni cambios de despliegue del servidor.
