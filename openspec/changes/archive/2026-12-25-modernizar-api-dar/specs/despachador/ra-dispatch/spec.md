# Spec Delta

## MODIFIED Requirements

### Requirement: Contrato del backend de asignaciones y despachos RA
`GET /ra/centrales`, `/ra/zonas`, `/ra/ordenes`, `/ra/asignaciones`, `/ra/reportes` y `/ra/despachado` SHALL filtrar por `area_id` o claves del reporte sin decorador de sesión y devolver filas como objetos con nombre; los listados SHALL usar `{ data, meta: { total } }`. `POST /ra/asignaciones/` SHALL llamar a `asignar()` y responder HTTP 201 con `{ id }`; `DELETE /ra/asignaciones/:id` a `terminar_asignacion()` y HTTP 200 con `{ updated: 1 }`. `POST /ra/despachado` y `/ra/despachado_os` SHALL reenviar los parámetros a la API externa con `despachador = auth.user.username` y conservar la respuesta de la API externa; `PUT` SHALL marcar `buzon_deshabilitado` y responder HTTP 200 con `{ updated }`. Los errores SHALL ser JSON `{ message }` con estado 401/403/404/405; las validaciones HTTP 422 con `{ errors }`.

#### Scenario: Asignación RA creada en el backend
- **WHEN** se envía `POST /ra/asignaciones/` con `destinatario_id` y zona o central
- **THEN** el backend invoca `asignar` con zona y central vacías convertidas en `NULL` y responde HTTP 201 con `{ id: <resultado> }`

#### Scenario: Despacho RA reenvía el usuario de sesión
- **WHEN** un despachador autenticado envía `POST /ra/despachado` o `/ra/despachado_os`
- **THEN** el backend añade `despachador` con su `username` y reenvía los parámetros a la API externa configurada

#### Scenario: Silenciar despacho RA
- **WHEN** se envía `PUT /ra/despachado` con `folio`, `iddt` y `telefono`
- **THEN** el backend marca `buzon_deshabilitado` en las filas coincidentes y responde `{ updated }` con el número de filas actualizadas

### Requirement: Contrato paginado de reportes RA
`GET /ra/reportes` SHALL aceptar `area_id`, `page`, `limit`, `order`, `direction`, `search_field`, `search_op`, `search_value` y `dispatched`, validar los campos contra una lista blanca, ordenar con desempate estable (por defecto por `folio` descendente con desempate `folio`, `iddt`) y devolver `{ data, meta }` con filas como objetos con nombre y todas las columnas del reporte. `meta` SHALL incluir `total` del conjunto filtrado, sin `counts`; cuando recibe `page` y `limit` SHALL paginar en servidor y añadir `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`. Sin `dispatched=0` la respuesta incluye también los despachados.

#### Scenario: Consulta paginada y filtrada
- **WHEN** se envía `GET /ra/reportes` con `area_id`, `page`, `limit`, búsqueda, orden y filtro de despachados
- **THEN** la respuesta contiene solo las filas de esa página como objetos con nombre, `meta.total` del conjunto filtrado y los campos de paginación

#### Scenario: Orden por defecto por folio descendente
- **WHEN** se envía `GET /ra/reportes` sin `order` o con un `order` fuera de la lista blanca
- **THEN** las filas se ordenan por `folio` descendente con desempate `iddt`, de modo que la primera página muestra los folios más recientes

#### Scenario: Orden con desempate estable
- **WHEN** varias filas comparten el valor del campo de orden
- **THEN** el orden añade un desempate por `folio` e `iddt` para que las páginas no repitan ni omitan filas

#### Scenario: Campo fuera de lista blanca
- **WHEN** la petición envía un campo de orden o búsqueda no permitido
- **THEN** el backend lo ignora, responde sin fallar y aplica el orden por defecto (`folio` descendente) o no aplica búsqueda

#### Scenario: Búsqueda numérica de demorat
- **WHEN** la petición busca `demorat` con `search_op` igual a `==`, `>=` o `<=` y un valor numérico
- **THEN** se filtran los reportes comparando `demorat` numéricamente

## ADDED Requirements

### Requirement: Contrato paginado y filtrado de órdenes de servicio RA
`GET /ra/ordenes` SHALL exigir membresía `despachador` (401/403 JSON), aceptar `area_id`, `page`, `limit`, `order`, `direction`, `search_field`, `search_value` y `dispatched`, y filtrar por `area_id`. SHALL devolver `{ data: [objetos con nombre con las columnas actuales de wsordeneserv_central], meta: { total } }`; con `page` y `limit` SHALL paginar en servidor (1-based) y añadir `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`, con `total` del conjunto filtrado.

#### Scenario: Listado paginado de órdenes
- **WHEN** se envía `GET /ra/ordenes` con `area_id`, `page` y `limit`
- **THEN** la respuesta contiene solo las filas de esa página como objetos con nombre y `meta` incluye `total`, `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`

#### Scenario: Listado de órdenes sin paginación
- **WHEN** se envía `GET /ra/ordenes` solo con `area_id`
- **THEN** la respuesta devuelve todas las filas del área como objetos con nombre y `meta` contiene solo `total`

### Requirement: Listas blancas de búsqueda y orden de órdenes RA
`GET /ra/ordenes` SHALL validar `search_field` contra `categcli`, `tiposerv`, `servicio`, `orden`, `oficina`, `movimiento` (columna `clavemov`) y `estado`, buscando por contenido en la columna mapeada. SHALL validar `order` contra `fechaor`, `orden`, `oficina`, `servicio`, `clavemov` y `estado`; con `order` válido usará `direction` (`asc` por defecto) y desempatará por `orden`. Campos fuera de lista blanca SHALL ignorarse sin error.

#### Scenario: Búsqueda de órdenes por campo permitido
- **WHEN** se envía `GET /ra/ordenes` con `search_field=servicio` y `search_value=49`
- **THEN** el backend filtra las órdenes del área cuyo campo `servicio` contiene `49`; si `search_field` está fuera de la lista blanca se ignora sin error

### Requirement: Orden por defecto y filtro de despachados de órdenes RA
Sin `order` válido `GET /ra/ordenes` SHALL ordenar por `orden` descendente. Con `dispatched=0` o `false` SHALL excluir las filas cuyo `despachado` es verdadero. `meta.total` SHALL reflejar el conjunto filtrado.

#### Scenario: Orden por defecto y orden personalizado de órdenes
- **WHEN** se consulta `GET /ra/ordenes` sin `order` o con un `order` fuera de la lista blanca
- **THEN** las filas se ordenan por `orden` descendente; cuando `order` es válido se usa `direction` (`asc` por defecto) con desempate estable por `orden`

#### Scenario: Filtro de órdenes no despachadas
- **WHEN** se envía `GET /ra/ordenes` con `dispatched=0` o `false`
- **THEN** la respuesta excluye las órdenes cuyo `despachado` es verdadero y `meta.total` refleja el conjunto filtrado
