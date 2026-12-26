# Tasks

## 1. Utilidades REST y contrato común

- [x] 1.1 Crear `applications/dar/modules/rest.py` con helpers de listado `{ data, meta }`, paginación `page`/`limit`, respuestas de mutación `{ id }`/`{ updated }`/`{ deleted }`, errores JSON `{ message }` y validación 422 `{ errors }`; verificar con una prueba directa en Python de las funciones de paginación y normalización de errores.
- [x] 1.2 Implementar guards JSON de sesión/rol (401/403) que preserven las reglas actuales de `auth` y `Validate`, y verificar la respuesta JSON del helper ante sesión ausente y rol insuficiente.
- [x] 1.3 Definir en `modules/db` los conversores/DTO con nombre para booleanos `'T'`/`'F'` y filas de consultas SQL, sin cambiar columnas ni reglas de negocio; verificar que ningún conversor devuelve tuplas.

## 2. Catálogos administrativos

- [x] 2.1 Migrar `controllers/admin.py` para exigir rol administrativo, responder 401/403 JSON y devolver `{ data, meta: { total } }` con objetos con nombre en los cinco catálogos; verificar con `curl.exe -sk` cada `GET /admin/...` con sesión, sin sesión (401) y con rol no administrativo (403).
- [x] 2.2 Mantener la composición `nombre + ' - ' + descripcion` de `/admin/grupos` en el objeto devuelto; verificar el contenido del primer elemento de `/admin/grupos`.

## 3. Administración de usuarios

- [x] 3.1 Migrar `GET /admin_user/user` (controlador y `modules/db/admin.py`) a `{ data: [{ id, name, registration_key }], meta }` con `page`/`limit`, conservando filtros y alcance territorial; verificar con `curl.exe -sk` el listado paginado y filtrado con un administrador y con un `administrador_territorial`.
- [x] 3.2 Migrar las mutaciones de `admin_user.py` (`user`, `grupos`, `areas`) a 201/200/422 y errores JSON 403/405; verificar alta, edición inválida (422), borrado referenciado (405) y asociación/desasociación.
- [x] 3.3 Verificar que `GET /admin_user/user/:id` mantiene `grupos`, `areas`, `deletable` y nombres de auditoría como objeto con nombre; comprobar el JSON completo de un usuario existente.

## 4. Administración de destinatarios

- [x] 4.1 Migrar `GET /admin_destinatario/destinatarios` a `{ data: [{ id, nombre, activo }], meta }` con `activo` booleano y `page`/`limit`, conservando filtros y alcance territorial; verificar con `curl.exe -sk` el listado paginado/filtrado y su alcance.
- [x] 4.2 Migrar `admin_destinatario.py` (`destinatarios`, `areas`, `smsgrupos`, `grupos`) a 201 `{ id }`, 200 `{ updated }`/`{ deleted }`, 422 `{ errors }`, 403/405 JSON; verificar validación duplicada (422), borrado referenciado (405) y las asociaciones.
- [x] 4.3 Verificar que el callback de borrado de `smsgrupo` sigue terminando asignaciones y que `GET /admin_destinatario/destinatarios/:id` mantiene relaciones y auditoría; comprobar el efecto en ambos casos del callback.

## 5. Administración de zonas

- [x] 5.1 Migrar `controllers/admin_zonas.py` a `{ data: [{ id, nombre, descripcion }], meta }` con `page`/`limit`, y a mutaciones 201/200/422 con errores JSON 401/403; verificar listado territorial, detalle, alta válida e inválida y edición fuera de alcance.
- [x] 5.2 Verificar que la eliminación de zona responde `{ deleted }` y que el detalle incluye área, territorio y nombres de auditoría; comparar el JSON con la respuesta actual esperada.

## 6. Autenticación

- [x] 6.1 Migrar `controllers/auth.py` para que el login fallido responda HTTP 401 `{ message: "Credenciales no válidas." }` y conservar `GET /auth/login` (objeto o `null`), `DELETE` y `POST /auth/impersonate/:id`; verificar login de usuario, login de destinatario, login fallido, logout y personificación con los códigos esperados.
- [x] 6.2 Migrar `GET /auth/users` a `{ data: [{ id, name, username }], meta: { total } }`; verificar búsqueda con y sin `name` y el límite de 10 filas.
- [x] 6.3 Verificar que las reglas de autenticación local (`request.is_local`), smsgrupo 1, `registration_key` y permiso `impersonate` no cambiaron de comportamiento; probar al menos un caso local y uno no local.

## 7. Buzón y reportes del destinatario

- [x] 7.1 Migrar `controllers/buzon.py` (`claves`, `pending`, `asignaciones`) a `{ data, meta }` con objetos `{ id, clave, tipo_clave, descripcion }` y `{ ra, tp }` con objetos con nombre; verificar con `curl.exe -sk` los tres endpoints y el 401 sin sesión.
- [x] 7.2 Migrar `modules/db/buzon.py` y los controladores `buzon_ra.py`/`buzon_tp.py` para que los reportes `GET /buzon_ra/reportes` y `GET /buzon_tp/reportes` devuelvan `{ data, meta }` con objetos con nombre y `page`/`limit` opcionales; verificar una consulta sin paginar y una paginada.
- [x] 7.3 Verificar que `POST /buzon_ra/cierre/`, `GET/PUT /buzon_tp/reporte/:id`, `GET /buzon_tp/options/:id` conservan la forma de respuesta de las APIs externas (`{ accepted, message }`, `{}`, choices y respuesta PUT) y que los errores de sesión son JSON 401.

## 8. Despachador, asignaciones y reportes RA/TP

- [x] 8.1 Migrar `controllers/despachador.py` para devolver áreas (`automatico` booleano), grupos e historial como `{ data: [objetos], meta }` y `PUT /despachador/areas/:id` como `{ updated }`; verificar `/despachador/areas`, `/despachador/grupos`, historial y actualización fuera de alcance (403).
- [x] 8.2 Migrar `GET /despachador/destinatarios?area_id=` a `{ data: [{ id, nombre, telefono, activo, grupos }], meta }` y `PUT` a `{ updated }`; verificar listado, actualización y 403 fuera de alcance.
- [x] 8.3 Migrar `ra.py` y `tp.py` para que zonas, centrales, órdenes, asignaciones y despachados devuelvan objetos con nombre; `POST` de asignaciones responde 201 `{ id }`, `DELETE` de asignaciones 200 `{ updated: 1 }`, `PUT` de despachado 200 `{ updated }`; verificar cada endpoint y la conservación de la respuesta de los `POST` reenviados a las APIs externas.
- [x] 8.4 Migrar `GET /ra/reportes` y `GET /tp/reportes` para devolver `{ data: [objetos con nombre], meta: { total, page, limit, totalPages, hasNext, hasPrev } }` con `page`/`limit` opcionales, conservando listas blancas, orden estable (por defecto `folio` descendente en RA e `id` descendente en TP), filtro `dispatched=0` y búsqueda numérica de `demorat` en RA; verificar RA y TP con y sin paginación, búsqueda, orden y totales, sin `meta.counts`.
- [x] 8.5 Extender `GET /ra/ordenes` con búsqueda y ordenamiento con listas blancas (`OS_SEARCH_FIELDS`/`OS_ORDER_FIELDS`), filtro `dispatched=0`/`false` y paginación opcional `page`/`limit`, reutilizando los helpers de `modules/db/despachador.py`; verificar respuesta `{ data, meta }` con y sin paginación, búsqueda y orden válidos e inválidos.

## 9. Dashboard e información auxiliar

- [x] 9.1 Migrar `controllers/dashboard.py` para que `DELETE /dashboard/database/:tabla` devuelva `{ deleted }` y se conserven los objetos de `GET /dashboard/database`, `/dashboard/scripts` y `/dashboard/sms`; verificar los tres borrados y los tres GET con sesión administradora.
- [x] 9.2 Migrar `controllers/info.py` a `{ data: [{ html, ... }], meta: { total } }` y verificar que `GET /apk` sigue devolviendo `{ link, version, descargado }` como objeto.

## 10. Integración y compatibilidad final

- [x] 10.1 Verificar con `git diff` que `controllers/api.py`, `controllers/appadmin.py`, `controllers/default.py` y las llamadas salientes a APIs externas no cambiaron de contrato; confirmar que `api.py` no usa los nuevos helpers.
- [x] 10.2 Ejecutar una matriz de humo con el backend levantado (`python web2py.py -a a -i "localhost" -p 8000 -c "ssl/server.crt" -k "ssl/server.key"`) que cubra login, listados paginados, mutaciones 201/200, validaciones 422, errores 401/403/405, reportes RA/TP y endpoints de buzón/despachador; comparar cada respuesta con el contrato de `design.md`.
- [x] 10.3 Ejecutar `node C:\nvm4w\nodejs\node_modules\@fission-ai\openspec\bin\openspec.js validate modernizar-api-dar --strict` y corregir cualquier error o advertencia de los artefactos del cambio.
