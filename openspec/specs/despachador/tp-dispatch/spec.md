# despachador/tp-dispatch Specification

## Purpose

Describe las operaciones TP del despachador por área: asignación de destinatarios a zonas y despacho manual de reportes TP con filtros, ordenamiento, actualización y visualización de despachos.

## Requirements

### Requirement: Carga y presentación de asignaciones TP
La ruta `/despachador/areas/:id/tp/reportes/asignaciones` SHALL consultar `GET /tp/zonas?area_id=` y `GET /tp/asignaciones?area_id=`. En escritorio SHALL mostrar a la izquierda una pestaña "Zonas" con tarjetas por zona y sus asignaciones y a la derecha la lista de destinatarios arrastrables. En móvil SHALL mostrar pestañas "Zonas" y "Destinatarios", deshabilitando esta última si no hay destinatarios. Si no hay zonas SHALL mostrarse "No se encontraron zonas asociadas al área.".

#### Scenario: Área TP con zonas en escritorio
- **WHEN** el usuario abre las asignaciones TP en escritorio y hay zonas asociadas
- **THEN** se muestran las tarjetas de zonas con sus asignaciones y la lista de destinatarios

#### Scenario: Área TP sin zonas
- **WHEN** el área no tiene zonas asociadas
- **THEN** se muestra "No se encontraron zonas asociadas al área."

#### Scenario: Vista móvil TP
- **WHEN** el usuario abre las asignaciones TP en pantalla menor que `lg`
- **THEN** se muestran las pestañas Zonas y Destinatarios, esta última deshabilitada si no hay destinatarios

### Requirement: Asignación TP por arrastre
Al soltar destinatarios sobre una tarjeta de zona, por cada destinatario no asignado previamente en esa zona SHALL enviarse `POST /tp/asignaciones/` con `{ zona_id, destinatario_id }`. Si ya estaba asignado SHALL mostrarse la notificación de error "{nombre} ya estaba asignado en {zona}"; si se asigna SHALL mostrarse "{nombre} se asignó en {zona}". Tras completar el lote SHALL recargarse la lista de asignaciones una sola vez.

#### Scenario: Asignar zona por arrastre
- **WHEN** el usuario suelta un destinatario no asignado sobre la tarjeta de una zona
- **THEN** se envía `POST /tp/asignaciones/` con `zona_id` y `destinatario_id`, se muestra el mensaje de éxito y se recargan las asignaciones

#### Scenario: Destinatario duplicado en zona
- **WHEN** el usuario suelta un destinatario ya asignado en esa zona
- **THEN** se muestra "{nombre} ya estaba asignado en {zona}" y no se envía petición para ese destinatario

### Requirement: Asignación TP desde flujo móvil
En móvil, al seleccionar destinatarios SHALL mostrarse un pie con "Zona" y "Activar". "Zona" SHALL abrir un diálogo con casillas y "Asignar" deshabilitado sin selección. "Asignar" SHALL enviar `POST /tp/asignaciones/` por cada destinatario × zona con `{ zona_id, destinatario_id }`, sin validar duplicados, y luego mostrar "Asignar Ok.", recargar asignaciones y cerrar el diálogo. Ocultar el diálogo SHALL limpiar la selección.

#### Scenario: Asignar zonas en móvil
- **WHEN** el usuario móvil selecciona destinatarios y zonas y pulsa "Asignar"
- **THEN** se envía un `POST /tp/asignaciones/` por cada combinación destinatario × zona, se muestra "Asignar Ok.", se recargan las asignaciones y se cierra el diálogo

#### Scenario: Limpiar selección al cerrar diálogo TP
- **WHEN** se oculta el diálogo de zonas o el diálogo de destinatarios
- **THEN** se limpian las selecciones correspondientes

### Requirement: Carga y filtros de reportes TP manuales
`/despachador/areas/:id/tp/reportes/manual` SHALL consultar `GET /tp/reportes?area_id=` antes de renderizar y consumir los reportes como objetos con nombre. SHALL ofrecer actualización con obsolescencia de 60 s, filtro "Despachados" (marcado por defecto, de modo que el listado inicial incluye también los reportes despachados) y búsqueda por `numero`, `identificativo`, `zona`, `modelo`, `alarma`, `pendientes`, `piezas`, `direccion`, `cerradura`, `categoria`, `soporte`, `fecha_averia` y `tiempo`.

#### Scenario: Actualizar reportes TP manuales
- **WHEN** el usuario pulsa "Actualizar" o han pasado más de 60 segundos desde la última actualización
- **THEN** el botón muestra estado obsoleto y al pulsarlo se consulta nuevamente el endpoint y se limpia la marca

#### Scenario: Filtrar por número telefónico
- **WHEN** el usuario selecciona el campo `numero` e introduce un valor
- **THEN** se muestran los reportes cuyo `numero_telefonico` contiene el valor sin distinguir mayúsculas

#### Scenario: Mostrar despachados por defecto
- **WHEN** el usuario abre el despacho manual TP
- **THEN** "Despachados" está marcado y la petición no envía `dispatched=0`, por lo que la lista incluye reportes despachados y no despachados

#### Scenario: Filtrar despachados
- **WHEN** el usuario desmarca "Despachados"
- **THEN** se ocultan los reportes con `despachado` verdadero, incluidos los despachados en la sesión tras actualizar

### Requirement: Ordenamiento de reportes TP manuales
El listado SHALL ofrecer ordenar por `id` (por defecto ascendente), `numero_telefonico`, `zona`, `identificativo`, `modelo`, `alarma` (mapeada a `codigos_de_alarma`), `estados_pendientes`, `categoria` o `soporte`. El orden SHALL resolverse en servidor y reiniciar la página a la 1; `fabricante` SHALL retirarse del menú por no estar mapeada.

#### Scenario: Ordenar reportes TP manuales por zona
- **WHEN** el usuario elige ordenar por `zona`
- **THEN** la petición envía el orden por `zona` y la lista se ordena por las zonas de los reportes

#### Scenario: Ordenar por alarma
- **WHEN** el usuario elige ordenar por `alarma`
- **THEN** la petición envía el orden por `codigos_de_alarma` y la lista se ordena por ese campo

#### Scenario: Cambiar el orden reinicia la página
- **WHEN** el usuario cambia el orden estando en una página mayor que 1
- **THEN** la nueva petición usa `page=1` y `limit=20`

### Requirement: Despacho manual de reportes TP
Las tarjetas SHALL mostrar número, identificativo, zona, modelo, alarma, pendientes, piezas, dirección, cerradura, categoría, soporte, fecha y tiempo, y silenciar despachos con `PUT /tp/despachado` (`averia_id`, `telefono`). Con reportes seleccionados, "Enviar a" SHALL abrir "Destinatarios" y enviar `POST /tp/despachado` por reporte × destinatario (`averia_id`, `telefono`, `nombre`); todo `'1'` SHALL mostrar "Despachos completados.", si alguno falla "Algunos despachos no se completaron.".

#### Scenario: Enviar reportes TP a destinatarios
- **WHEN** el usuario selecciona reportes TP, pulsa "Enviar a", elige destinatarios y confirma
- **THEN** se envía `POST /tp/despachado` por cada combinación reporte × destinatario y se informa "Despachos completados." si todas las respuestas son `'1'`

#### Scenario: Despacho TP parcial
- **WHEN** al menos un `POST /tp/despachado` responde distinto de `'1'`
- **THEN** se muestra "Algunos despachos no se completaron." y se refrescan los reportes si hubo algún éxito

#### Scenario: Ver despachos de reporte TP
- **WHEN** el usuario pulsa "Despachado N vez/veces" en una tarjeta TP
- **THEN** se consulta `GET /tp/despachado?averia_id=` y se listan los despachos con antigüedad, fechas y opción "Silenciar" cuando aplica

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

### Requirement: Paginación en servidor de reportes manuales TP
El listado SHALL solicitar `GET /tp/reportes` con `page` y `limit` de 20 registros por página, mostrar controles anterior/siguiente y el texto `inicio-fin de total`, limpiar la selección al cambiar de página y conservar la página actual al actualizar. Búsqueda, orden y filtro "Despachados" SHALL resolverse en servidor sobre todo el conjunto y reiniciar a la página 1.

#### Scenario: Carga paginada inicial
- **WHEN** el usuario abre el despacho manual TP
- **THEN** la petición incluye `page=1`, `limit=20`, `order=id`, `direction=asc` y no envía `dispatched=0`; "Despachados" está marcado y se muestran los reportes del Área incluidos los despachados, la página 1 con hasta 20 tarjetas, el texto de paginación `1-N de total` y el botón anterior deshabilitado

#### Scenario: Avanzar y retroceder de página
- **WHEN** el usuario pulsa siguiente o anterior
- **THEN** la petición usa `page` y `limit` de la página destino, la lista se reemplaza por esa página y los botones se deshabilitan en los extremos

#### Scenario: Cambiar búsqueda, orden o filtro reinicia la página
- **WHEN** el usuario está en una página mayor que 1 y cambia la búsqueda, el orden o el filtro "Despachados"
- **THEN** la nueva petición usa `page=1` y `limit=20` y el resultado corresponde a todo el conjunto del Área con ese criterio

#### Scenario: Contadores del área
- **WHEN** el listado termina de cargar
- **THEN** "Pendientes" y "No despachados" muestran los totales del Área, no los de la página cargada

#### Scenario: Limpiar selección al paginar
- **WHEN** el usuario tiene reportes seleccionados y cambia de página
- **THEN** la selección queda vacía

#### Scenario: Actualizar conserva la página
- **WHEN** el usuario pulsa "Actualizar" estando en la página 2
- **THEN** la petición conserva `page=2` y `limit=20`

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
