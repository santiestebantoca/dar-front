# Design

## Context

Ver `proposal.md` para la motivación. Estado actual relevante:

- El backend está en `D:\proyectos\web2py\applications\dar`. Los controladores consumidos por el frontend son `admin.py`, `admin_user.py`, `admin_destinatario.py`, `admin_zonas.py`, `auth.py`, `buzon.py`, `buzon_ra.py`, `buzon_tp.py`, `despachador.py`, `ra.py`, `tp.py`, `dashboard.py`, `info.py` y `apk.py`.
- Las consultas SQL directas (`executesql`), vistas y procedimientos almacenados suelen devolver tuplas posicionales. El frontend actual las mapea por índices en stores como `admin-users.js`, `despachador.js`, `buzon.js`, `despachador-ra-reportes.js` y `despachador-tp-reportes.js`.
- Los listados administrativos devuelven `{ data, total }` con `limit=min,max`; los reportes de despacho devuelven `{ data, total, counts }` con `limit=min,max`.
- Las altas/ediciones usan `validate_and_insert`/`validate_and_update` y responden HTTP 200 con `{ id, errors }` o `{ updated, errors }`. Las validaciones fallidas no usan HTTP 422.
- Los controladores usan mezclas de `@auth.requires_membership`, `@auth.requires_login` y clases `Validate` locales; los errores de sesión/permiso salen como HTML o con códigos inconsistentes.
- `controllers/api.py` (`despachado_tp`, `pendiente_tp`) lo consume Malagón y debe permanecer sin cambios. También son externas las APIs que invoca el backend: cierre/despacho RA, órdenes RA, TP y envío de SMS.
- No hay tests automatizados; la verificación será con el backend web2py levantado y peticiones HTTP, más `openspec validate`.

## Goals / Non-Goals

**Goals:**

- Establecer un contrato JSON uniforme para todos los endpoints frontend de `dar`.
- Devolver filas siempre como objetos con nombre, sin tuplas posicionales.
- Unificar listados, paginación, mutaciones, errores y validaciones.
- Mantener las reglas de negocio, permisos, filtros, ordenamiento, alcance territorial y respuestas de integraciones externas.
- Dejar el backend listo para la capa `src/api` + `src/types` con Pinia Colada de las fases siguientes.

**Non-Goals:**

- Cambiar el frontend, sus stores o sus componentes en esta fase.
- Modificar `controllers/api.py`, `controllers/appadmin.py`, `controllers/default.py` ni los archivos de vistas web2py.
- Cambiar el esquema de base de datos, tablas, vistas o procedimientos almacenados.
- Modificar el comportamiento de las APIs externas de SIPREC, SIGETP, SMS ni el flujo de cierre/despacho.
- Corregir reglas de negocio ajenas al contrato (por ejemplo, la validación de periodos de dashboard o la lógica de autenticación local se mantienen como están).
- Actualizar los requisitos de frontend que citan el contrato anterior; se harán en las fases de frontend correspondientes.

## Decisions

### 1. Módulo de utilidades REST y convenciones comunes

Se creará un módulo Python en `applications/dar/modules/` (por ejemplo `modules/rest.py`) con helpers para:

- Respuestas de listado: `list_response(data, total=None, page=None, limit=None, extra_meta=None)` que devuelve:
  - `{ "data": [...], "meta": { "total": n } }` si no hay paginación;
  - `{ "data": [...], "meta": { "total": n, "page": p, "limit": l, "totalPages": tp, "hasNext": ..., "hasPrev": ... } }` si hay `page` y `limit`.
- Respuestas de mutación: `created(id)` → HTTP 201 `{ "id": id }`; `updated(n)` → HTTP 200 `{ "updated": n }`; `deleted(n)` → HTTP 200 `{ "deleted": n }`.
- Errores JSON: `json_error(status, message)` con cuerpo `{ "message": message }`, usado para 401, 403, 404 y 405.
- Validación: `validation_error(errors)` que normaliza `res.errors` de web2py a `{ "errors": { campo: ["mensaje", ...] } }` con HTTP 422.
- Decoradores/guards de sesión y rol que respondan 401 (sin sesión) o 403 (sesión sin permiso) en JSON, reemplazando las respuestas HTML de web2py sin alterar las reglas de autorización.
- Paginación: lectura de `page` y `limit` enteros positivos; si ambos están presentes se pagina con `limitby=((page-1)*limit, page*limit)` y se calcula `total` y `totalPages`; si faltan se devuelve todo con `meta.total`. Se elimina el uso de `limit=min,max` en endpoints frontend.

Alternativas descartadas:

- **Mantener tuplas y adaptar en el frontend**: perpetúa el mapeo por índices y contradice el tipo de DTO de admred. Se descarta.
- **Soportar ambos contratos simultáneamente en los mismos endpoints**: añade ramas y pruebas innecesarias; solo `api.py` es externo y se congela aparte.
- **Usar `limit=min,max` en los endpoints modernizados**: obliga a un mapeo especial en la capa API; se prefiere `page`/`limit` como en admred.

### 2. Forma de los errores y códigos HTTP

- Sin sesión → HTTP 401 `{ "message": "Not authorized" }` (o mensaje equivalente en español/inglés consistente; el frontend usará el código y el `message`).
- Sesión sin permiso/alcance → HTTP 403 `{ "message": "Forbidden." }` (se conservan los mensajes específicos cuando existan, por ejemplo el mensaje de integridad).
- Regla de integridad → HTTP 405 `{ "message": "..." }`.
- Recurso inexistente → HTTP 404 `{ "message": "..." }`.
- Validación de formularios → HTTP 422 `{ "errors": { campo: ["mensaje", ...] } }`.
- Errores no controlados → se mantiene el comportamiento web2py (500); no se convierten errores de servicios externos en respuestas 200 falsas.
- `POST /auth/login` fallido → HTTP 401 `{ "message": "Credenciales no válidas." }`; `GET /auth/login` sin sesión sigue devolviendo `null` en HTTP 200 para que el guard pueda sondear la sesión.

### 3. DTOs con nombre por dominio

Los campos se obtienen de las columnas actuales de cada consulta; no se cambian nombres de negocio ni se añaden columnas no consultadas. Los booleanos de PostgreSQL (`'T'`/`'F'`) se normalizan a booleanos JSON en los DTO.

| Endpoint(s) | Forma objetivo |
| --- | --- |
| `GET /admin/authgroup`, `/admin/smsgrupos`, `/admin/grupos`, `/admin/areas_administradas`, `/admin/territorios_administrados` | `{ data: [objetos], meta: { total } }`; grupos con `nombre` compuesto y `descripcion` |
| `GET /admin_user/user` | `{ data: [{ id, name, registration_key }], meta }` con paginación `page`/`limit` |
| `GET /admin_user/user/:id` | Objeto con datos del usuario, `grupos`, `areas`, `deletable` y auditoría |
| `GET /admin_destinatario/destinatarios` | `{ data: [{ id, nombre, activo }], meta }` con `activo` booleano |
| `GET /admin_destinatario/destinatarios/:id` | Objeto con datos, `smsgrupos`, `grupos`, `areas`, `deletable` y auditoría |
| `GET /admin_zonas/zonas` | `{ data: [{ id, nombre, descripcion }], meta }` |
| `GET /admin_zonas/zonas/:id` | Objeto con zona, área, territorio y auditoría |
| `GET /auth/users` | `{ data: [{ id, name, username }], meta: { total } }` |
| `GET /buzon/claves` | `{ data: [{ id, clave, tipo_clave, descripcion }], meta: { total } }` |
| `GET /buzon/pending` | `{ ra, tp }` (objeto con contadores) |
| `GET /buzon/asignaciones` | `{ ra: [{ territorio, area, zona, central }], tp: [{ territorio, area, zona }] }` |
| `GET /buzon_ra/reportes`, `GET /buzon_tp/reportes` | `{ data: [objetos con las columnas actuales del reporte], meta }`; `page`/`limit` opcionales |
| `GET /despachador/areas` | `{ data: [{ id, nombre, automatico, territorio_id, territorio_nombre, territorio_orden }], meta }`, `automatico` booleano |
| `GET /despachador/grupos` | `{ data: [{ nombre, descripcion }], meta }` |
| `GET /despachador/area_automatico_log/:id` | `{ data: [objetos de la vista], meta }` (máximo 10, orden descendente) |
| `GET /despachador/destinatarios?area_id=` | `{ data: [{ id, nombre, telefono, activo, grupos }], meta }`, `activo` booleano |
| `GET /ra/zonas`, `/ra/centrales`, `/ra/asignaciones` | `{ data: [objetos con nombre], meta: { total } }` |
| `GET /ra/ordenes` | `{ data: [objetos con nombre con las columnas actuales de wsordeneserv_central], meta: { total, ...paginación } }` con `area_id`, `search_field`/`search_value`, `dispatched`, `order`/`direction` y `page`/`limit` opcionales |
| `GET /tp/zonas`, `/tp/asignaciones` | `{ data: [objetos con nombre], meta: { total } }` |
| `GET /ra/despachado`, `/ra/despachado_os`, `/tp/despachado` | Lista de objetos `{ anombre, days, telefono, fechas: [{ enfecha, despachador, buzon_deshabilitado, recibo }] }` (se conserva la agrupación por teléfono) |
| `GET /ra/reportes`, `/tp/reportes` | `{ data: [objetos con las columnas actuales], meta: { total, ...paginación } }` con `total` del conjunto filtrado; sin `counts` |
| `GET /dashboard/database`, `/dashboard/scripts`, `/dashboard/sms` | Se conservan sus objetos actuales con claves con nombre; no se envuelven en `{ data, meta }` porque no son listados de filas |
| `GET /apk` | Objeto `{ link, version, descargado }` sin cambios |
| `GET /info` | `{ data: [{ html, ... }], meta: { total } }` |

Los nombres de columnas de reportes RA/TP y demás consultas SQL se tomarán de las listas `fds` y alias actuales (por ejemplo en `modules/db/despachador.py` y `modules/db/buzon.py`), documentando cada DTO en `modules/db` para que las fases de frontend generen `src/types/backend.ts` y `src/types/api.ts` a partir de ellos.

### 4. Mutaciones y asociaciones

- `POST` de alta individual → HTTP 201 `{ "id": <id> }`.
- `PUT` de actualización → HTTP 200 `{ "updated": <n> }`.
- `DELETE` de recurso o asociación → HTTP 200 `{ "deleted": <n> }`, salvo `DELETE /ra/asignaciones/:id` y `DELETE /tp/asignaciones/:id`, que terminan una asignación y responden `{ "updated": 1 }`.
- Las altas/actualizaciones que usan `validate_and_insert/update` responden HTTP 422 con `{ "errors": ... }` cuando `res.errors` no está vacío, y no devuelven HTTP 200 con errores.
- `PUT /despachador/despachado` y `/ra/despachado_os`/`/tp/despachado` pasan de devolver un entero a `{ "updated": <n> }`.
- `DELETE /dashboard/database/:tabla` pasa de devolver un entero a `{ "deleted": <n> }`.
- `POST /despachado`, `POST /despachado_os`, `POST /buzon_ra/cierre/`, `POST /buzon_tp/reporte/:id` y `POST /despachador/sms` conservan la forma de respuesta de la API externa que reenvían, ya que no son filas ni mutaciones locales.
- Las rutas y métodos HTTP existentes se conservan; no se renombran endpoints.

### 5. Autenticación y autorización

- Se unifican los guards de sesión/rol para que todos los endpoints frontend respondan JSON 401/403 en vez de HTML.
- Se conservan intactos: el login local de web2py, el login de destinatario por PIN y smsgrupo 1, la personificación con `auth.has_permission`, el cierre de sesión y las reglas de alcance `administrador_territorial`.
- Los catálogos `/admin/*` pasan a exigir rol `administrador` o `administrador_territorial` (antes grupos/smsgrupos/authgroup no validaban sesión y un rol no administrativo provocaba un 500 por `res` sin asignar).
- `controllers/api.py` queda fuera de este cambio y no usa los nuevos helpers ni cambia sus respuestas.

### 6. Paginación y compatibilidad de parámetros

- Endpoints paginados: `/admin_user/user`, `/admin_destinatario/destinatarios`, `/admin_zonas/zonas`, `/ra/ordenes`, `/ra/reportes`, `/tp/reportes`, `/buzon_ra/reportes`, `/buzon_tp/reportes`.
- `page` es 1-based; `limit` es el tamaño de página. Si se envían ambos se incluye `meta.page`, `meta.limit`, `meta.totalPages`, `meta.hasNext`, `meta.hasPrev`; si faltan se devuelve todo con `meta.total`.
- `limit=min,max` deja de usarse en endpoints frontend; `api.py` mantiene su contrato legacy intacto.
- En `/ra/reportes` y `/tp/reportes` se conservan las listas blancas de orden/búsqueda, la búsqueda numérica de `demorat` en RA, el orden estable y el filtro `dispatched=0`. El orden por defecto es `folio` descendente en RA e `id` descendente en TP. Los reportes devuelven `meta.total` del conjunto filtrado y los campos de paginación cuando corresponde, sin `meta.counts`, ya que los contadores globales de estado no forman parte de este diseño.
- `GET /ra/ordenes` reutiliza `apply_search`, `apply_dispatched` y `orderby_query` de `modules/db/despachador.py` con `OS_SEARCH_FIELDS` y `OS_ORDER_FIELDS`: búsqueda por contenido en `categcli`, `tiposerv`, `servicio`, `orden`, `oficina`, `movimiento` (columna `clavemov`) y `estado`; orden por `fechaor`, `orden`, `oficina`, `servicio`, `clavemov` y `estado`, con orden por defecto `orden` descendente y desempate por `orden`; filtro `dispatched=0`/`false` para órdenes no despachadas; `order` o `search_field` fuera de lista blanca se ignoran sin error.

## Risks / Trade-offs

- **Cambio incompatible con el frontend actual**: al modernizar los endpoints en su sitio, la aplicación actual quedará temporalmente incompatible hasta completar las fases 2–4. Mitigación: aplicar las fases en secuencia sobre la misma rama y no desplegar hasta que el frontend use el nuevo contrato; `api.py` se mantiene para Malagón.
- **Pérdida de campos o desalineación de columnas**: las consultas SQL y procedimientos devuelven tuplas con orden implícito. Mitigación: mapear cada `fds`/resultado a un DTO explícito en `modules/db` y verificar contra la base de datos antes de cerrar cada controlador.
- **Errores de validación de web2py**: `res.errors` puede contener listas, `Row` o claves no coincidentes con el payload. Mitigación: helper de normalización probado con altas/ediciones inválidas de usuarios, destinatarios y zonas.
- **Autenticación web2py**: cambiar los decoradores por guards propios puede alterar la respuesta de `auth.requires_login`/`auth.requires_membership` (por ejemplo impersonación). Mitigación: mantener las mismas comprobaciones de sesión, rol, alcance y `auth.impersonate`, y probar 401/403/405.
- **Clientes externos desconocidos**: aunque `api.py` está identificado como externo, otros scripts podrían consumir endpoints de `dar`. Mitigación: no cambiar rutas/métodos; confirmar consumidores antes de desplegar; `appadmin.py` y `default.py` se excluyen.
- **Sin tests automatizados**: la verificación depende de pruebas manuales contra web2py. Mitigación: checklist de peticiones HTTP por endpoint y `openspec validate --strict`.
- **Especificaciones de frontend con contrato antiguo**: los requisitos de UI que citan `limit=min,max` o `{ errors }` en respuestas 200 se actualizarán en las fases de frontend; esta fase solo cambia los requisitos de contrato del backend.

## Migration Plan

1. Implementar helpers REST y datos comunes en `applications/dar/modules/`.
2. Migrar los módulos/controladores en orden: catálogos y administración (`admin`, `admin_user`, `admin_destinatario`, `admin_zonas`), autenticación (`auth`), buzón (`buzon`, `buzon_ra`, `buzon_tp`), despachador (`despachador`, `ra`, `tp`), dashboard/info/apk.
3. Verificar cada grupo con el servidor web2py levantado (`curl.exe -sk`), incluyendo paginación `page`/`limit`, 422, 401/403/405 y respuestas de objetos con nombre.
4. Comprobar que `controllers/api.py`, `appadmin.py`, `default.py` y las llamadas a APIs externas no tienen cambios de contrato.
5. Dejar el cambio listo para la fase 2; no desplegar en producción hasta que el frontend de las fases 2–4 consuma el nuevo contrato.
6. Rollback: revertir el commit de backend; no hay cambios de esquema ni de datos persistentes.

## Open Questions

Ninguna pendiente que afecte al contrato de esta fase. Las decisiones de dependencias y componentes de las fases siguientes quedan para sus respectivos cambios.
