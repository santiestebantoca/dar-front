# despachador/ra-dispatch Specification

## Purpose

Describe las operaciones RA del despachador por área: asignación de destinatarios a centrales o zonas (automática/manual) y despacho manual de reportes RA y órdenes de servicio RA.

## Requirements

### Requirement: Carga y presentación de asignaciones RA
La ruta `/despachador/areas/:id/ra/reportes/asignaciones` SHALL consultar `GET /ra/centrales?area_id=`, `GET /ra/zonas?area_id=` y `GET /ra/asignaciones?area_id=` y mostrar en escritorio dos paneles: tarjetas de centrales/zonas con sus asignaciones a la izquierda y lista de destinatarios arrastrables a la derecha. En móvil SHALL mostrar pestañas "Centrales", "Zonas" y "Destinatarios". Si no hay centrales ni zonas SHALL mostrarse "No se encontraron centrales o zonas asociadas al área.".

#### Scenario: Área con centrales y zonas en escritorio
- **WHEN** el usuario abre las asignaciones RA en escritorio y el área tiene centrales y zonas
- **THEN** se muestran las tarjetas de centrales/zonas con sus asignaciones y la lista de destinatarios del área

#### Scenario: Área sin centrales ni zonas
- **WHEN** el área no tiene centrales ni zonas asociadas
- **THEN** se muestra "No se encontraron centrales o zonas asociadas al área."

#### Scenario: Vista móvil de asignaciones RA
- **WHEN** el usuario abre las asignaciones RA en pantalla menor que `lg`
- **THEN** se muestran las pestañas Centrales, Zonas y Destinatarios, con la última deshabilitada si no hay destinatarios

### Requirement: Asignación RA por arrastre
Al soltar destinatarios sobre una tarjeta de central o zona, por cada destinatario no asignado en esa tarjeta SHALL enviarse `POST /ra/asignaciones/` con `{ central_id, region_id, destinatario_id }` para central o `{ zona_id, destinatario_id }` para zona. Si ya estaba asignado SHALL mostrarse la notificación de error "{nombre} ya estaba asignado en {destino}"; si se asigna SHALL mostrarse "{nombre} se asignó en {destino}". Tras el lote SHALL recargarse la lista de asignaciones una sola vez.

#### Scenario: Asignar a central por arrastre
- **WHEN** el usuario suelta un destinatario no asignado sobre la tarjeta de una central
- **THEN** se envía `POST /ra/asignaciones/` con `central_id`, `region_id` y `destinatario_id`, se muestra el mensaje de éxito y se recargan las asignaciones

#### Scenario: Asignar a zona por arrastre
- **WHEN** el usuario suelta un destinatario no asignado sobre la tarjeta de una zona
- **THEN** se envía `POST /ra/asignaciones/` con `zona_id` y `destinatario_id`, se muestra el mensaje de éxito y se recargan las asignaciones

#### Scenario: Destinatario duplicado en destino
- **WHEN** el usuario suelta un destinatario ya asignado en esa central o zona
- **THEN** se muestra la notificación "{nombre} ya estaba asignado en {destino}" y no se envía petición para ese destinatario

### Requirement: Asignación RA desde flujo móvil
En móvil, seleccionar destinatarios SHALL mostrar un pie con "Central", "Zona" y "Activar". "Central"/"Zona" SHALL abrir un diálogo con casillas y "Asignar" deshabilitado sin selección. "Asignar" SHALL enviar `POST /ra/asignaciones/` por destinatario × central (`central_id`, `region_id`, `destinatario_id`) o, sin centrales, × zona (`zona_id`, `destinatario_id`), sin validar duplicados; luego SHALL mostrar "Asignar Ok.", recargar y cerrar. Ocultar los diálogos SHALL limpiar la selección.

#### Scenario: Asignar centrales y zonas en móvil
- **WHEN** el usuario móvil selecciona destinatarios y centrales y pulsa "Asignar"
- **THEN** se envían los `POST` de cada combinación destinatario × central, se muestra "Asignar Ok.", se recargan las asignaciones y se cierran los diálogos

#### Scenario: Prioridad de centrales sobre zonas
- **WHEN** el usuario tiene marcadas centrales y zonas simultáneamente y pulsa "Asignar"
- **THEN** solo se envían asignaciones de destinatario × central

#### Scenario: Limpiar selección al cerrar diálogo
- **WHEN** se oculta el diálogo de centrales o zonas
- **THEN** se limpian los destinatarios y las centrales o zonas seleccionadas

### Requirement: Órdenes de servicio RA
`/despachador/areas/:id/ra/ordenes` SHALL consultar `GET /ra/ordenes?area_id=` antes de renderizar, refrescar cada 30 segundos y pausar el refresco con el diálogo de destinatarios abierto. SHALL ofrecer "Despachados", búsqueda directa `LIMITADOS` (`categcli=LM`), `NHPLUS` (`tiposerv=NHPLUS`), `servicio`, `orden`, `oficina`, `movimiento` (`clavemov`) y `estado`, y orden cíclico sobre `fechaor`, `orden`, `oficina`, `servicio`, `clavemov` y `estado`.

#### Scenario: Auto-refresco de órdenes
- **WHEN** el usuario permanece en la vista de órdenes más de 30 segundos con el diálogo de destinatarios cerrado
- **THEN** se vuelve a consultar `GET /ra/ordenes?area_id=` y se actualiza la lista

#### Scenario: Filtrar órdenes limitados
- **WHEN** el usuario selecciona el campo directo LIMITADOS en la búsqueda
- **THEN** se aplica el filtro `categcli` igual a `LM`

#### Scenario: Ordenar órdenes
- **WHEN** el usuario pulsa repetidamente el botón de ordenamiento sobre un campo
- **THEN** alterna entre orden ascendente y descendente y, tras descendente, vuelve al orden por defecto `orden asc`

### Requirement: Campos de tarjeta de orden RA
Cada tarjeta de orden de servicio SHALL mostrar ORDEN, Oficina, Servicio, Serv. Asociado, Mov, Estado, Fecha Ord., Cliente, Direcc, CL, Ruta, Observación y Reverso.

#### Scenario: Ver campos de una orden
- **WHEN** el usuario mira la tarjeta de una orden de servicio
- **THEN** se muestran los campos ORDEN, Oficina, Servicio, Serv. Asociado, Mov, Estado, Fecha Ord., Cliente, Direcc, CL, Ruta, Observación y Reverso

### Requirement: Despacho manual de órdenes RA
Con órdenes seleccionadas, "Enviar a" SHALL abrir "Destinatarios" y enviar `POST /ra/despachado_os` por orden × destinatario con `{ idorden, idregion, telefono, nombre }`. Si todas las respuestas son `'1'` SHALL mostrar "Despachos completados.", limpiar la selección, cerrar el diálogo y refrescar; si alguna falla SHALL mostrar "Algunos despachos no se completaron.". Las órdenes despachadas SHALL permitir ver y silenciar despachos con `PUT /ra/despachado_os` (`idorden`, `idregion`, `telefono`).

#### Scenario: Despacho manual de órdenes exitoso
- **WHEN** el usuario selecciona órdenes, elige destinatarios y todos los `POST` responden `'1'`
- **THEN** se muestra "Despachos completados.", se limpia la selección, se cierra el diálogo y se refrescan las órdenes

#### Scenario: Despacho manual de órdenes parcial
- **WHEN** al menos un `POST /ra/despachado_os` responde distinto de `'1'`
- **THEN** se muestra "Algunos despachos no se completaron." y se refrescan las órdenes si hubo algún éxito

#### Scenario: Ver y silenciar despachos de una orden
- **WHEN** el usuario expande una orden despachada
- **THEN** se consulta `GET /ra/despachado_os? idorden=&idregion=` y se muestran los despachos con la opción "Silenciar" cuando el buzón no está deshabilitado

### Requirement: Despacho manual de reportes RA
`/despachador/areas/:id/ra/reportes/manual` SHALL consultar `GET /ra/reportes?area_id=` y mapear 29 columnas. SHALL ofrecer actualización obsoleta a los 60 s, filtro "Despachados", búsqueda directa `LIMITADOS` (`categcli`), `NHPLUS` (`tiposerv`) y campos con `demorat` (`==`, `>=`, `<=`), y orden por `folio` (defecto), `planta`, `zona`, `problema` o `grupo`. Tarjetas SHALL mostrar los campos del reporte y ver y silenciar despachos con `PUT /ra/despachado` (`folio`, `iddt`, `telefono`).

#### Scenario: Actualizar reportes manuales RA
- **WHEN** el usuario pulsa "Actualizar" o han pasado más de 60 segundos desde la última actualización
- **THEN** el botón muestra estado obsoleto y al pulsarlo se consulta nuevamente el endpoint y se limpia la marca

#### Scenario: Buscar por demora
- **WHEN** el usuario selecciona el campo `demorat>=` e introduce un número
- **THEN** se filtran los reportes cuyo valor numérico de `demorat` es mayor o igual al número indicado

#### Scenario: Enviar reportes RA a destinatarios
- **WHEN** el usuario selecciona reportes, pulsa "Enviar a", elige destinatarios y confirma
- **THEN** se envía `POST /ra/despachado` por cada combinación reporte × destinatario con `{ folio, iddt, grupo, telefono, nombre }`; si todas responden `'1'` se muestra "Despachos completados.", en caso contrario "Algunos despachos no se completaron."

#### Scenario: Ver y silenciar despachos de reporte RA
- **WHEN** el usuario expande una tarjeta con reportes despachados
- **THEN** se consultan los despachos con `GET /ra/despachado` por `folio`, `iddt` y `grupo` y se permite silenciar con `PUT /ra/despachado` por `folio`, `iddt` y `telefono`

### Requirement: Contrato del backend de asignaciones y despachos RA
`GET /ra/centrales`, `/ra/zonas`, `/ra/ordenes`, `/ra/asignaciones`, `/ra/reportes` y `/ra/despachado` SHALL filtrar por `area_id` o claves del reporte sin decorador de sesión. `POST /ra/asignaciones/` SHALL llamar a `asignar()` y devolver `{ errors: {}, id }`; `DELETE /ra/asignaciones/:id` a `terminar_asignacion()`. `POST /ra/despachado` y `/ra/despachado_os` SHALL reenviar los parámetros a la API externa con `despachador = auth.user.username`; `PUT` SHALL marcar `buzon_deshabilitado`.

#### Scenario: Asignación RA creada en el backend
- **WHEN** se envía `POST /ra/asignaciones/` con `destinatario_id` y zona o central
- **THEN** el backend invoca `asignar` con zona y central vacías convertidas en `NULL` y responde `{ errors: {}, id: <resultado> }`

#### Scenario: Despacho RA reenvía el usuario de sesión
- **WHEN** un despachador autenticado envía `POST /ra/despachado` o `/ra/despachado_os`
- **THEN** el backend añade `despachador` con su `username` y reenvía los parámetros a la API externa configurada

#### Scenario: Silenciar despacho RA
- **WHEN** se envía `PUT /ra/despachado` con `folio`, `iddt` y `telefono`
- **THEN** el backend marca `buzon_deshabilitado` en las filas coincidentes y devuelve el número de filas actualizadas

### Requirement: Paginación en servidor de reportes manuales RA
El listado SHALL solicitar `GET /ra/reportes` con `limit=min,max` de 20 registros por página, mostrar controles anterior/siguiente y el texto `inicio-fin de total`, limpiar la selección al cambiar de página y conservar la página actual al actualizar. Búsqueda, orden y filtro "Despachados" SHALL resolverse en servidor sobre todo el conjunto y reiniciar a la página 1.

#### Scenario: Carga paginada inicial
- **WHEN** el usuario abre el despacho manual RA
- **THEN** la petición incluye `limit=0,20`, `order=folio`, `direction=desc` y no envía `dispatched=0`; "Despachados" está marcado y se muestran los reportes del área incluidos los despachados, la página 1 con hasta 20 tarjetas, el texto de paginación `1-N de total` y el botón anterior deshabilitado

#### Scenario: Orden inicial por folio descendente
- **WHEN** el usuario abre el despacho manual RA sin haber cambiado el orden
- **THEN** la lista muestra primero los folios más recientes (`folio` descendente) y el menú de orden indica `folio (desc)`

#### Scenario: Avanzar y retroceder de página
- **WHEN** el usuario pulsa siguiente o anterior
- **THEN** la petición usa el `limit` de la página destino, la lista se reemplaza por esa página y los botones se deshabilitan en los extremos

#### Scenario: Cambiar búsqueda, orden o filtro reinicia la página
- **WHEN** el usuario está en una página mayor que 1 y cambia la búsqueda, el orden o el filtro "Despachados"
- **THEN** la nueva petición usa `limit=0,20` y el resultado corresponde a todo el conjunto del área con ese criterio

#### Scenario: Contadores del área
- **WHEN** el listado termina de cargar
- **THEN** "Pendientes" y "No despachados" muestran los totales del área, no los de la página cargada

#### Scenario: Limpiar selección al paginar
- **WHEN** el usuario tiene reportes seleccionados y cambia de página
- **THEN** la selección queda vacía

#### Scenario: Actualizar conserva la página
- **WHEN** el usuario pulsa "Actualizar" estando en la página 2
- **THEN** la petición conserva el `limit` de la página 2

### Requirement: Filtro de despachados en servidor RA
Por defecto "Despachados" SHALL estar marcado y el listado SHALL incluir también los reportes despachados (sin enviar `dispatched=0`). Con "Despachados" desmarcado, el listado SHALL consultar solo reportes con `despachado` falso; los despachados en la sesión SHALL desaparecer al actualizar.

#### Scenario: Mostrar despachados por defecto
- **WHEN** el usuario abre el despacho manual RA
- **THEN** "Despachados" está marcado y la petición no envía `dispatched=0`, por lo que la lista incluye reportes despachados y no despachados

#### Scenario: Ocultar despachados
- **WHEN** el usuario desmarca "Despachados"
- **THEN** la petición envía `dispatched=0` y la lista contiene solo reportes no despachados

#### Scenario: Recién despachado desaparece tras actualizar
- **WHEN** el usuario despacha un reporte y se refresca la lista con "Despachados" desmarcado
- **THEN** ese reporte ya no aparece en el listado

### Requirement: Contrato paginado de reportes RA
`GET /ra/reportes` SHALL aceptar `area_id`, `limit=min,max`, `order`, `direction`, `search_field`, `search_op`, `search_value` y `dispatched`, validar los campos contra una lista blanca, ordenar con desempate estable (por defecto por `folio` descendente con desempate `folio`, `iddt`) y devolver `{ data, total, counts }`, con `total` del conjunto filtrado y `counts` del área (`all`, `notDispatched`). Sin `dispatched=0` la respuesta incluye también los despachados.

#### Scenario: Consulta paginada y filtrada
- **WHEN** se envía `GET /ra/reportes` con `area_id`, `limit`, búsqueda, orden y filtro de despachados
- **THEN** la respuesta contiene solo las filas de esa página que cumplen los filtros, `total` del conjunto filtrado y `counts` del área completa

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
