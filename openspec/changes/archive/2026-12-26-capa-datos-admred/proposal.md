# Proposal

## Why

El backend de la fase 1 ya expone el contrato REST moderno (`{ data, meta }`, DTO con nombre, mutaciones con objeto y validaciones 422), pero la capa de datos del frontend sigue usando 26 stores legacy en JavaScript que esperan `res.data`, `limit=min,max` y tuplas posicionales. Por eso la aplicación aún no es compatible con los listados y mutaciones reales; esta fase migra la capa de datos antes de abordar la migración visual a BootstrapVueNext.

## What Changes

- Se completan los tipos de dominio en `src/types` (modelos, parámetros de consulta y respuestas de los endpoints de `dar`) derivados de los DTO del backend.
- Se crean los módulos `src/api/*` por dominio/controlador, tipados y apoyados en el cliente `src/api/client`; todas las peticiones de dominio dejan de usar axios directo.
- Se ajustan las claves de consulta de `src/lib/query-keys.ts` y se implementa la capa Pinia Colada por dominio siguiendo `admred`: hooks de consulta, mutaciones con invalidación de caché, composables de filtros/paginación y hooks de autenticación, personificación y sesión.
- **BREAKING** Se migran los bloques `<script>` de las vistas que consumen stores a los nuevos hooks y composables: paginación con `page`/`limit`, lectura de objetos con nombre, mutaciones con `{ id }`, `{ updated }` o `{ deleted }` y validaciones 422 gestionadas como errores por campo. Las plantillas y los componentes visuales no se migran en esta fase.
- Se retiran los stores de dominio legacy y la fachada `src/stores/axios.js` cuando queden sin consumidores. Se conserva `src/stores/snackbar.js` y el resto de infraestructura visual legacy hasta la fase 4.
- Se actualizan los requisitos de frontend que aún describen el contrato antiguo (`limit=min,max`, tuplas de `data.data`, `{ updated, errors }` y stores legacy) en las specs de los dominios afectados.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `admin/destinatarios`: el listado usa paginación `page`/`limit` y los errores de validación se gestionan desde el contrato 422; la eliminación consume `{ deleted }`.
- `admin/users`: listado con `page`/`limit`, edición con HTTP 200 `{ updated }` o 422 por campo y eliminación con `{ deleted }`.
- `admin/zonas`: listado con `page`/`limit`, alta con HTTP 201 `{ id }`/422 por campo y eliminación con `{ deleted }`.
- `auth/session`: la sesión y el login se consultan mediante la capa de datos tipada, conservando las reglas de autenticación y personificación.
- `buzon/home`: las claves de cierre se consumen como objetos con nombre `{ id, clave, tipo_clave, descripcion }` en `{ data, meta }`.
- `buzon/ra-reportes`: los reportes RA se consumen como objetos con nombre en `{ data, meta }`, sin mapeo posicional de 21 columnas.
- `buzon/tp-reportes`: los reportes TP se consumen como objetos con nombre en `{ data, meta }`, sin mapeo posicional de 12 columnas ni dependencia de un store legacy.
- `despachador/area-sms`: el filtro de grupos conserva su comportamiento sin depender de un store legacy de Pinia.
- `despachador/ra-dispatch`: el despacho manual RA pagina con `page`/`limit`, consume reportes como objetos con nombre y reinicia la página al cambiar filtros u orden.
- `despachador/tp-dispatch`: el despacho manual TP pagina con `page`/`limit`, consume reportes como objetos con nombre y reinicia la página al cambiar filtros u orden.

## Impact

- `src/types/api.ts`, `src/types/models.ts` y, si se requiere, `src/types/backend.ts`.
- Nuevos módulos `src/api/*.ts` para autenticación, catálogos administrativos, usuarios, destinatarios, zonas, buzón, despachador, RA, TP, dashboard, info y apk.
- `src/lib/query-keys.ts` y `src/stores/<dominio>/` con hooks, mutaciones y composables de Pinia Colada.
- Bloques `<script>` de las vistas que dejan de usar los stores legacy; sin cambios de plantilla ni de componentes `bs-*`/`app-*`.
- Eliminación de los stores de dominio legacy y `src/stores/axios.js` cuando no tengan consumidores.
- Specs de los diez dominios listados arriba.
- Sin cambios en backend, endpoints, `controllers/api.py`, integraciones externas ni dependencias nuevas.
