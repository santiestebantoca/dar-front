# despachador/recipients Specification

## Purpose

Describe los comportamientos compartidos del despachador sobre destinatarios: lista de destinatarios del área con búsqueda y filtros, selección y arrastre, activación/desactivación masiva, diálogo de destinatarios para despacho manual y visualización de despachos con opción de silenciar.

## Requirements

### Requirement: Lista de destinatarios del área
Los destinatarios del área SHALL obtenerse con `GET /despachador/destinatarios?area_id=:id` y mostrarse con casilla, nombre y grupos (sin teléfono), en rojo si `activo` es falso. La búsqueda SHALL filtrar por subcadena de nombre sin distinguir mayúsculas, separando por espacios y reemplazando la primera coma por espacio; coincide cualquier término (no todos); cambiarla SHALL limpiar la selección. El filtro por grupos SHALL mostrar solo destinatarios de algún grupo de intervención seleccionado.

#### Scenario: Buscar destinatario por varios términos
- **WHEN** el usuario escribe "perez juan" en el buscador
- **THEN** se muestran los destinatarios cuyo nombre contiene al menos uno de los términos sin distinguir mayúsculas

#### Scenario: Limpiar selección al buscar
- **WHEN** el usuario modifica el texto de búsqueda con destinatarios seleccionados
- **THEN** la selección se vacía

#### Scenario: Filtrar por grupo de intervención
- **WHEN** el usuario selecciona uno o más grupos en "Seleccionar grupos"
- **THEN** la lista muestra solo los destinatarios que tienen alguno de esos grupos

#### Scenario: Destinatario inactivo
- **WHEN** un destinatario tiene `activo` falso
- **THEN** su nombre se muestra en rojo en la lista

### Requirement: Selección y arrastre de destinatarios
Los destinatarios SHALL poder seleccionarse individualmente o con "seleccionar todo" (marca todos los destinatarios filtrados por grupos, ignorando la búsqueda local). Los seleccionados SHALL poder arrastrarse en formato JSON `application/json`; arrastrar uno no seleccionado SHALL seleccionar solo ese elemento. Mientras hay arrastre activo, las tarjetas destino SHALL mostrar borde discontinuo rojo y resaltarse al entrar el puntero.

#### Scenario: Arrastrar selección
- **WHEN** el usuario arrastra un destinatario seleccionado hacia una tarjeta de asignación
- **THEN** se transfiere el JSON con la selección y la tarjeta activa se resalta

#### Scenario: Arrastrar elemento no seleccionado
- **WHEN** el usuario arrastra un destinatario que no estaba seleccionado
- **THEN** la selección pasa a contener solo ese destinatario antes de iniciar el arrastre

#### Scenario: Seleccionar todo
- **WHEN** el usuario marca "seleccionar todo"
- **THEN** la selección incluye todos los destinatarios filtrados por grupos aunque no coincidan con la búsqueda local, y al desmarcar queda vacía

### Requirement: Activación y desactivación de destinatarios
La acción "Activar" SHALL enviar `PUT /despachador/destinatarios/:id` con `{ activo: true }` por cada destinatario seleccionado y la acción "Desactivar" el mismo endpoint con `{ activo: false }`; ambas SHALL ejecutarse en paralelo, luego recargar los destinatarios del área y mostrar el indicador global de carga (la recarga ocurre aunque no haya selección). La selección SHALL NOT limpiarse automáticamente tras la operación.

#### Scenario: Activar destinatarios
- **WHEN** el usuario selecciona destinatarios y pulsa "Activar"
- **THEN** se envía un `PUT` por destinatario con `activo: true`, se recargan los destinatarios y siguen seleccionados

#### Scenario: Desactivar destinatarios
- **WHEN** el usuario selecciona destinatarios y pulsa "Desactivar"
- **THEN** se envía un `PUT` por destinatario con `activo: false` y se recargan los destinatarios

#### Scenario: Sin selección
- **WHEN** el usuario pulsa "Activar" o "Desactivar" sin destinatarios seleccionados
- **THEN** no se envía ningún `PUT`, pero igualmente se consulta `GET /despachador/destinatarios` para recargar la lista

### Requirement: Diálogo de destinatarios para despacho manual
El diálogo "Destinatarios" SHALL mostrar la lista de destinatarios del área con búsqueda y selección, y un botón "Enviar" deshabilitado si no hay destinatarios seleccionados. Al montar el componente (al cargar la vista, no en cada apertura) SHALL restablecerse el filtro de grupos a vacío; cerrar y reabrir el diálogo conserva el filtro. Al pulsar "Enviar" SHALL solicitarse al despacho manual el envío a los destinatarios seleccionados.

#### Scenario: Abrir diálogo de envío
- **WHEN** el usuario abre "Destinatarios" desde una vista de despacho manual
- **THEN** se muestra la lista de destinatarios y el filtro de grupos se restablece a vacío solo al montar la vista, no al reabrir el diálogo

#### Scenario: Enviar sin selección
- **WHEN** no hay destinatarios seleccionados en el diálogo
- **THEN** el botón "Enviar" está deshabilitado

#### Scenario: Confirmar destinatarios
- **WHEN** hay destinatarios seleccionados y el usuario pulsa "Enviar"
- **THEN** el componente de despacho inicia el envío a los destinatarios seleccionados

### Requirement: Visualización de despachos por destinatario
La lista SHALL mostrar carga mientras los despachos son `null` y, con datos, por teléfono el nombre, la antigüedad (`hoy`, `ayer`, `N días`, `1..4 sem` o `+1 mes`), el teléfono y "Silenciar" si el último despacho no tiene el buzón deshabilitado. Al expandir SHALL mostrar por fecha el despachador, un icono de recibido si `recibo` es verdadero (azul si es `DELIVRD`) y una campana tachada si el buzón estaba deshabilitado. "Silenciar" SHALL ejecutar el `PUT` y recargar los despachos.

#### Scenario: Ver despachos de un reporte
- **WHEN** el usuario expande "Despachado N vez/veces" en una tarjeta
- **THEN** se consulta el endpoint de despachos y se listan por teléfono los destinatarios con antigüedad y detalle de fechas

#### Scenario: Silenciar despachos
- **WHEN** el usuario pulsa "Silenciar" en un despacho cuyo buzón no está deshabilitado
- **THEN** se envía el `PUT` de silenciado con los identificadores del reporte u orden y el teléfono, y se recarga la lista de despachos

#### Scenario: Buzón ya silenciado
- **WHEN** el último despacho del destinatario tiene `buzon_deshabilitado` verdadero
- **THEN** la acción "Silenciar" no se muestra para ese despacho

### Requirement: Eliminación de asignaciones de destinatarios
Las filas de asignación SHALL mostrar el nombre del destinatario con estilo rojo si está inactivo y sus grupos; al expandir la fila SHALL mostrar quién creó la asignación, la fecha de inicio y la acción "Eliminar asignación". Eliminar SHALL enviar `DELETE /ra/asignaciones/:id` o `DELETE /tp/asignaciones/:id` según el tipo y, si la respuesta contiene `updated` verdadero, recargar las asignaciones del área.

#### Scenario: Eliminar asignación RA
- **WHEN** el usuario expande una asignación RA y pulsa "Eliminar asignación"
- **THEN** se envía `DELETE /ra/asignaciones/:id` y, si `updated` es verdadero, se recargan las asignaciones del área

#### Scenario: Eliminar asignación TP
- **WHEN** el usuario elimina una asignación TP
- **THEN** se envía `DELETE /tp/asignaciones/:id` y, si `updated` es verdadero, se recargan las asignaciones del área

### Requirement: Contrato del backend de destinatarios y asignaciones
`GET /despachador/destinatarios?area_id=` SHALL exigir membresía `despachador` y llamar a `destinatarios(area, usuario)`, devolviendo `{ data: [{ id, nombre, telefono, activo, grupos }], meta: { total } }` con `activo` booleano; `PUT /despachador/destinatarios/:id` SHALL exigir membresía y que el destinatario pertenezca a un área del usuario y responder HTTP 200 con `{ updated }`. `DELETE /ra/asignaciones/:id` y `DELETE /tp/asignaciones/:id` SHALL invocar `terminar_asignacion`/`terminar_asignacion_tp` con el usuario actual y responder HTTP 200 con `{ updated: 1 }`. Los errores de sesión, permiso y alcance SHALL responder HTTP 401/403 con JSON `{ message }`; las validaciones HTTP 422 con `{ errors }`.

#### Scenario: Desactivar destinatario fuera de alcance
- **WHEN** un despachador intenta actualizar un destinatario que no pertenece a sus áreas
- **THEN** el backend responde HTTP 403 con JSON `{ message }` `Forbidden.`

#### Scenario: Eliminar asignación en el backend
- **WHEN** se envía `DELETE /ra/asignaciones/:id` o `DELETE /tp/asignaciones/:id`
- **THEN** el backend ejecuta el procedimiento de término con el id de la asignación y del usuario, y responde HTTP 200 con `{ updated: 1 }`

#### Scenario: Listado de destinatarios del área
- **WHEN** se consulta `GET /despachador/destinatarios?area_id=<id>`
- **THEN** el backend devuelve los destinatarios del área como objetos con nombre en `{ data, meta }`
