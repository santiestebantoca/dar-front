# admin/destinatarios Specification

## Purpose

Describe la gestión administrativa de destinatarios: listado filtrado y paginado por datos, área, grupos y estado; alta asistida; detalle y edición; asociaciones de áreas, grupos de mensajería y de intervención; eliminación y metadatos.

## Requirements

### Requirement: Listado, filtros y paginación de destinatarios
La ruta `/admin/destinatarios` SHALL mostrar una tabla paginada de 10 filas con la columna `nombre`; los destinatarios con `activo` falso SHALL mostrarse en rojo en la tabla de escritorio. Filtros: nombre, clave, pin, teléfono, territorio, área, grupo de intervención, grupo de mensajería, "Sin área" y "Desactivado". Al aplicar filtros se consulta `GET /admin_destinatario/destinatarios` con `page` y `limit` y los filtros con valor. Al desmontar el listado se limpian filtros, datos y página.

#### Scenario: Listado inicial
- **WHEN** el usuario entra a `/admin/destinatarios`
- **THEN** se consulta `GET /admin_destinatario/destinatarios` con `page=1` y `limit=10` y se muestra la explicación de que son trabajadores que reciben SMS según sus grupos de mensajería

#### Scenario: Filtrar por grupo y estado
- **WHEN** el usuario selecciona un grupo de mensajería y marca "Desactivado"
- **THEN** la consulta incluye `smsgrupo=<id>` y `no_activo=true`, usa `page=1` y vuelve a la página 1

#### Scenario: Activación de "Sin área"
- **WHEN** el usuario marca "Sin Área"
- **THEN** territorio y área se limpian y deshabilitan y la consulta incluye `no_area=true`

#### Scenario: Resumen y limpieza de filtros
- **WHEN** hay filtros aplicados
- **THEN** el control principal muestra un resumen legible de ellos y permite limpiarlos con un botón

### Requirement: Alta de destinatario mediante asistente
La ruta `/admin/destinatarios/new` SHALL guiar la creación en cuatro pasos: "Datos generales", "Áreas asociadas", "Grupos de mensajería" y "Grupos de intervención". El paso 1 SHALL crear el destinatario con `POST /admin_destinatario/destinatarios` y los siguientes SHALL asociar áreas y grupos. Al finalizar SHALL mostrarse "Registro creado." y volver al listado; si se abandona tras crear el registro, SHALL eliminarse el parcial sin notificación.

#### Scenario: Creación completa de destinatario
- **WHEN** el usuario completa los cuatro pasos y pulsa "Terminar"
- **THEN** se muestra "Registro creado.", se refresca el listado y se navega a `/admin/destinatarios`

#### Scenario: Abandono del asistente
- **WHEN** el usuario sale después de crear el destinatario en el paso 1 sin finalizar
- **THEN** se envía `DELETE /admin_destinatario/destinatarios/:id` sin esperar respuesta ni mostrar mensaje

### Requirement: Detalle y edición de destinatario
La ruta `/admin/destinatarios/:id` SHALL mostrar Nombre, Clave, Pin, Teléfono, Correo, Activo ("Sí"/"No"), Áreas, grupos de mensajería e intervención (o `-` si vacías) y acciones Editar, asociaciones, Eliminar (solo si `deletable`) y Metadatos. La edición SHALL precargar los siete campos; nombre, apellidos y teléfono SHALL ser obligatorios con "Este campo no puede estar vacío" y guardar con `PUT /admin_destinatario/destinatarios/:id`.

#### Scenario: Ver detalle
- **WHEN** se abre un destinatario existente
- **THEN** se consulta `GET /admin_destinatario/destinatarios/:id` y se muestran sus datos, asociaciones y acciones

#### Scenario: Validación de edición
- **WHEN** se intenta guardar sin nombre, apellidos o teléfono
- **THEN** se muestra "Este campo no puede estar vacío" en los campos faltantes y no se envía la petición

#### Scenario: Editar destinatario
- **WHEN** la edición es válida y el servidor responde HTTP 200 con `{ updated }`
- **THEN** se refrescan el detalle y el listado y se vuelve al detalle

#### Scenario: Errores de validación al editar destinatario
- **WHEN** el servidor responde HTTP 422 con `{ errors }` al guardar la edición
- **THEN** los errores se muestran por campo en el formulario sin navegar

### Requirement: Asociaciones del destinatario
Los formularios de áreas, grupos de mensajería e intervención SHALL usar casillas y persistir cada cambio con `POST` o `DELETE` en `/admin_destinatario/{areas,smsgrupos,grupos}` con `{ destinatario_id, ... }` (en `DELETE` el cuerpo JSON es `params`, sin envolver en `data`), refrescando el detalle. Al desmarcar el smsgrupo `1` SHALL pedirse confirmación: "Todas las asignaciones que tenga el destinatario se perderán. Desea continuar?"; si se cancela, la casilla sigue marcada sin enviar petición.

#### Scenario: Asociar área
- **WHEN** el usuario marca un área para un destinatario
- **THEN** se envía `POST /admin_destinatario/areas` con `destinatario_id` y `area_id` y se refresca el detalle

#### Scenario: Quitar área
- **WHEN** el usuario desmarca un área
- **THEN** se envía `DELETE /admin_destinatario/areas` con el cuerpo JSON `{ destinatario_id, area_id }` y se refresca el detalle

#### Scenario: Desmarcar grupo de mensajería crítico
- **WHEN** el usuario desmarca el grupo de mensajería con id `1` y cancela la confirmación
- **THEN** la casilla vuelve a quedar marcada y no se envía ningún cambio

#### Scenario: Desmarcar grupo de mensajería crítico confirmando
- **WHEN** el usuario desmarca el grupo con id `1` y acepta la confirmación
- **THEN** se envía `DELETE /admin_destinatario/smsgrupos` con `destinatario_id` y `smsgrupo_id` y se refresca el detalle

### Requirement: Eliminación y metadatos de destinatario
La acción Eliminar SHALL abrir un diálogo con "Va a eliminar el destinatario {name}. Este destinatario se puede eliminar de forma segura." y al confirmar enviar `DELETE /admin_destinatario/destinatarios/:id`; si el servidor responde HTTP 200 con `{ deleted }` SHALL mostrarse "Registro eliminado.", refrescar el listado y volver a `/admin/destinatarios`. Cerrar sin eliminar SHALL volver al detalle. Metadatos SHALL mostrar Creado por, Creado en, Modificado por y Modificado en, con `-` en los ausentes.

#### Scenario: Eliminar destinatario
- **WHEN** el usuario con `deletable` verdadero confirma la eliminación
- **THEN** se envía `DELETE`, el servidor responde `{ deleted }`, se muestra "Registro eliminado." y se vuelve al listado

#### Scenario: Cancelar eliminación
- **WHEN** el usuario cierra el diálogo sin confirmar
- **THEN** no se envía petición y se vuelve al detalle

#### Scenario: Ver metadatos
- **WHEN** el usuario abre Metadatos
- **THEN** se muestran los cuatro campos de auditoría o `-` en los ausentes

### Requirement: Contrato del listado de destinatarios en el backend
`GET /admin_destinatario/destinatarios` SHALL devolver `{ data, meta }` con filas como objetos `{ id, nombre, activo }`, donde `activo` es booleano, y filtrar por `nombre`, `clave`, `pin`, `telefono`, `no_activo`, `no_area`, `area`, `territorio`, `smsgrupo`, `grupo`, `page` y `limit`; cuando recibe `page` y `limit` SHALL paginar en servidor y añadir a `meta` los campos `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`. Para `administrador_territorial` SHALL limitar a destinatarios de sus áreas o sin área creados por él.

#### Scenario: Listado con alcance territorial
- **WHEN** un `administrador_territorial` consulta el listado de destinatarios
- **THEN** el backend solo devuelve destinatarios de sus áreas o sin área creados por él, como objetos con nombre en `{ data, meta }`

#### Scenario: Filtro por grupo de mensajería
- **WHEN** la consulta incluye `smsgrupo=<id>`
- **THEN** el backend filtra los destinatarios asociados a ese grupo de mensajería

#### Scenario: Listado paginado de destinatarios
- **WHEN** la consulta incluye `page` y `limit`
- **THEN** el backend devuelve solo las filas de esa página y `meta` incluye `total`, `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`

### Requirement: Reglas de integridad de destinatarios en el backend
`POST`, `PUT` y `DELETE` de destinatarios y asociaciones SHALL exigir rol `administrador` o `administrador_territorial`, respondiendo HTTP 401/403 con JSON `{ message }` si falta sesión o rol. El backend SHALL validar teléfono, pin y clave únicos (`Ya este número existe`, `Ya existe la clave`), responder HTTP 422 con `{ errors }` ante validaciones fallidas y HTTP 405 con JSON `{ message }` al borrar un destinatario referenciado en `os` o `reparada_ra`, y terminar las asignaciones activas RA/TP del destinatario al quitarle un área. Las altas SHALL responder HTTP 201 con `{ id }`; actualizaciones y borrados de asociaciones SHALL responder HTTP 200 con `{ updated }` o `{ deleted }` según corresponda.

#### Scenario: Teléfono o clave duplicados
- **WHEN** se intenta guardar un destinatario con un teléfono o una clave ya existentes
- **THEN** el backend responde HTTP 422 con `{ errors }` incluyendo el error de validación en el campo correspondiente

#### Scenario: Eliminar destinatario referenciado
- **WHEN** se intenta eliminar un destinatario cuya `clave_reparador` aparece en `os` o `reparada_ra`
- **THEN** el backend responde HTTP 405 con JSON `{ message }` de regla de integridad

#### Scenario: Quitar área a un destinatario
- **WHEN** se elimina una asociación de área del destinatario
- **THEN** el backend termina las asignaciones RA y TP activas del destinatario en esa área y responde HTTP 200 con `{ deleted }`

### Requirement: Finalización de asignaciones al quitar el smsgrupo 1
`DELETE /admin_destinatario/smsgrupos` SHALL invocar `terminar_asignaciones_destinatario(destinatario_id, usuario_sesion)` después de eliminar una asociación cuando `request.vars.smsgrupo_id == 1` se cumple con un valor numérico `1`. Quitar otro grupo de mensajería no invoca el procedimiento.

#### Scenario: Quitar el smsgrupo 1 con cuerpo JSON numérico
- **WHEN** se invoca `DELETE /admin_destinatario/smsgrupos` con `{"destinatario_id": 5, "smsgrupo_id": 1}` y existe la asociación
- **THEN** la asociación se elimina, el callback posterior al borrado ejecuta el procedimiento con el destinatario y el usuario de sesión, y las asignaciones RA y TP activas del destinatario quedan con `termina` establecido

#### Scenario: Quitar un grupo de mensajería distinto
- **WHEN** se elimina una asociación con `smsgrupo_id` distinto de `1`
- **THEN** la asociación se elimina y el procedimiento de término de asignaciones no se invoca

### Requirement: Dependencia del formato de petición en el callback de smsgrupos
El callback de borrado de `destinatario_smsgrupo` SHALL evaluar `request.vars.smsgrupo_id == 1` sin normalizar el tipo recibido y SHALL tomar `request.vars.destinatario_id` sin validarlo antes de interpolarlo en la llamada SQL; el término de asignaciones depende del formato de la petición.

#### Scenario: Valor de smsgrupo como texto
- **WHEN** `DELETE /admin_destinatario/smsgrupos` recibe `smsgrupo_id` como cadena `"1"`, formulario o parámetro de query
- **THEN** la asociación se elimina pero la comparación estricta con el entero `1` es falsa y el procedimiento de término de asignaciones no se invoca

#### Scenario: Asociación inexistente
- **WHEN** se invoca el borrado con `smsgrupo_id` igual a `1` y no existe la asociación del destinatario con ese grupo
- **THEN** el callback posterior al borrado no se dispara y el procedimiento de término de asignaciones no se invoca
