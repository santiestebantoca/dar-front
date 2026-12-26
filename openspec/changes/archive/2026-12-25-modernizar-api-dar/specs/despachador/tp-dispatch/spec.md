# Spec Delta

## MODIFIED Requirements

### Requirement: Contrato del backend de asignaciones y despachos TP
`GET /tp/zonas`, `/tp/asignaciones`, `/tp/reportes` y `/tp/despachado` SHALL filtrar por `area_id` o `averia_id` sin decorador de sesión y devolver filas como objetos con nombre; los listados SHALL usar `{ data, meta: { total } }`. `POST /tp/asignaciones/` SHALL llamar a `asignar_tp()` y responder HTTP 201 con `{ id }`; `DELETE /tp/asignaciones/:id` a `terminar_asignacion_tp()` y HTTP 200 con `{ updated: 1 }`. `POST /tp/despachado` SHALL reenviar los parámetros a la API externa con `despachador = auth.user.username` y conservar la respuesta de la API externa; `PUT` SHALL marcar `buzon_deshabilitado` y responder HTTP 200 con `{ updated }`. Los errores SHALL ser JSON `{ message }` con estado 401/403/404/405; las validaciones HTTP 422 con `{ errors }`.

#### Scenario: Asignación TP creada en el backend
- **WHEN** se envía `POST /tp/asignaciones/` con `destinatario_id` y `zona_id`
- **THEN** el backend invoca `asignar_tp` con el usuario de la sesión y responde HTTP 201 con `{ id: <resultado> }`

#### Scenario: Despacho TP reenvía el usuario de sesión
- **WHEN** un despachador autenticado envía `POST /tp/despachado`
- **THEN** el backend añade `despachador` con su `username` y reenvía los parámetros a la API externa configurada

#### Scenario: Silenciar despacho TP
- **WHEN** se envía `PUT /tp/despachado` con `averia_id` y `telefono`
- **THEN** el backend marca `buzon_deshabilitado` en las filas coincidentes y responde `{ updated }` con el número de filas actualizadas

### Requirement: Contrato paginado de reportes TP
`GET /tp/reportes` SHALL aceptar `area_id`, `page`, `limit`, `order`, `direction`, `search_field`, `search_value` y `dispatched`, validar los campos contra una lista blanca, ordenar con desempate estable por `id` (por defecto `id` descendente) y devolver `{ data, meta }` con filas como objetos con nombre y todas las columnas del reporte. `meta` SHALL incluir `total` del conjunto filtrado, sin `counts`; cuando recibe `page` y `limit` SHALL paginar en servidor y añadir `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`. Sin `dispatched=0` la respuesta incluye también los despachados.

#### Scenario: Consulta paginada y filtrada
- **WHEN** se envía `GET /tp/reportes` con `area_id`, `page`, `limit`, búsqueda, orden y filtro de despachados
- **THEN** la respuesta contiene solo las filas de esa página como objetos con nombre, `meta.total` del conjunto filtrado y los campos de paginación

#### Scenario: Orden por defecto por id descendente
- **WHEN** se envía `GET /tp/reportes` sin `order` o con un `order` fuera de la lista blanca
- **THEN** las filas se ordenan por `id` descendente, de modo que la primera página muestra los reportes con `id` más reciente

#### Scenario: Orden con desempate estable
- **WHEN** varias filas comparten el valor del campo de orden
- **THEN** el orden añade un desempate por `id` para que las páginas no repitan ni omitan filas

#### Scenario: Campo fuera de lista blanca
- **WHEN** la petición envía un campo de orden o búsqueda no permitido
- **THEN** el backend lo ignora, responde sin fallar y aplica el orden por defecto (`id` descendente) o no aplica búsqueda
