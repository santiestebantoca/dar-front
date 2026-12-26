# Proposal

## Why

El backend web2py de `dar` expone contratos heterogéneos y heredados: listados con filas como tuplas y `{ data, total }`, escrituras que responden `200` con `{ id, errors }` o `{ updated, errors }`, borrados que devuelven enteros o `{ deleted, errors }`, y errores de autorización que no siempre son JSON. Esto bloquea la migración del frontend a una capa tipada con Pinia Colada y errores normalizados estilo `admred`. La fase 1 establece un contrato REST consistente para todos los endpoints que consume el frontend, sin tocar `api.py` ni las integraciones externas.

## What Changes

- Se define un contrato REST uniforme para los endpoints del backend consumidos por el frontend:
  - filas siempre como objetos con nombre (sin tuplas posicionales);
  - listados como `{ data, meta }`, con metadatos de paginación cuando se usan `page` y `limit`;
  - altas, actualizaciones y borrados con respuestas JSON de objetos (`{ id }`, `{ updated }`, `{ deleted }`) y estados HTTP coherentes;
  - errores de autorización/sesión/regla de integridad como JSON `{ message }` con estado 401, 403, 404 o 405;
  - errores de validación como HTTP 422 con `{ errors }`.
- Se migran los controladores y módulos de `dar` usados por el frontend: `admin`, `admin_user`, `admin_destinatario`, `admin_zonas`, `auth`, `buzon`, `buzon_ra`, `buzon_tp`, `despachador`, `ra`, `tp`, `dashboard`, `info` y `apk`.
- Se convierten a objetos con nombre las filas devueltas por consultas SQL, vistas y procedimientos almacenados (catálogos, listados administrativos, reportes, asignaciones, áreas y grupos).
- `GET /ra/ordenes` incorpora búsqueda y ordenamiento con listas blancas, filtro de despachados y paginación opcional `page`/`limit`, reutilizando el patrón de `GET /ra/reportes`.
- Los catálogos administrativos pasan a exigir rol administrativo con respuestas JSON 401/403, eliminando el error 500 por `res` sin asignar.
- Se normalizan los booleanos de base de datos (`'T'`/`'F'`) a `true`/`false` en los DTO de los endpoints modernizados.
- **BREAKING**: cambian las formas de respuesta y los códigos de error de los endpoints consumidos por el frontend; el frontend actual no se adapta en esta fase y se actualizará en las fases posteriores del programa.
- No cambian los endpoints de `controllers/api.py` (Malagón), las llamadas salientes a SIPREC/SIGETP/SMS, las rutas ni los métodos HTTP existentes, ni el esquema de base de datos.

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `app/shell`: contrato HTTP uniforme, errores JSON con códigos 401/403/404/405, y envoltura `{ data, meta }` para `GET /info`.
- `auth/session`: respuesta 401 JSON para login fallido y listado de usuarios de personificación como `{ data, meta }` con objetos con nombre.
- `admin/catalogs`: catálogos administrativos autenticados/autorizados, con `{ data, meta }` y objetos con nombre.
- `admin/users`: listado paginado con objetos `{ id, name, registration_key }` y mutaciones con 422/201/200 y errores JSON.
- `admin/destinatarios`: listado con objetos `{ id, nombre, activo }`, validaciones 422 y mutaciones/respuestas JSON coherentes.
- `admin/zonas`: listado con objetos `{ id, nombre, descripcion }` y mutaciones/errores JSON coherentes.
- `buzon/home`: claves y asignaciones del buzón como objetos con nombre; claves envueltas en `{ data, meta }`.
- `dashboard/monitoring`: borrado de tablas vigiladas devuelve `{ deleted }` en lugar de un entero.
- `despachador/areas`: áreas, grupos e historial como objetos con nombre; actualización con `{ updated }` y errores JSON.
- `despachador/ra-dispatch`: asignaciones/despachos, órdenes de servicio con filtros/ordenamiento/paginación y reportes RA con objetos con nombre, paginación `page`/`limit` y `meta` con el total del conjunto filtrado.
- `despachador/recipients`: destinatarios como objetos con nombre y eliminación de asignaciones con `{ updated }`.
- `despachador/tp-dispatch`: asignaciones/despachos y reportes TP con objetos con nombre, paginación `page`/`limit` y `meta` con el total del conjunto filtrado.

## Impact

- Backend web2py `D:\proyectos\web2py\applications\dar`: controladores `admin.py`, `admin_user.py`, `admin_destinatario.py`, `admin_zonas.py`, `auth.py`, `buzon.py`, `buzon_ra.py`, `buzon_tp.py`, `despachador.py`, `ra.py`, `tp.py`, `dashboard.py`, `info.py`, `apk.py`; módulos `modules/db/admin.py`, `modules/db/buzon.py`, `modules/db/despachador.py` y un nuevo módulo de utilidades REST.
- Contrato HTTP de los endpoints consumidos por el frontend; `controllers/api.py` y `appadmin.py` quedan intactos.
- Frontend: sin cambios funcionales en esta fase; las fases 2–4 adaptarán tipos, clientes API y vistas al nuevo contrato.
- Specs: `app/shell`, `auth/session`, `admin/catalogs`, `admin/users`, `admin/destinatarios`, `admin/zonas`, `buzon/home`, `dashboard/monitoring`, `despachador/areas`, `despachador/ra-dispatch`, `despachador/recipients` y `despachador/tp-dispatch`.
- Sin nuevas dependencias ni migraciones de base de datos.
