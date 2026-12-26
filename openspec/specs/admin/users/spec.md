# admin/users Specification

## Purpose

Describe la gestión administrativa de usuarios del sistema (administradores y despachadores): listado con filtros y paginación, alta asistida, detalle, edición, asociaciones de áreas y grupos, bloqueo y eliminación.

## Requirements

### Requirement: Listado, filtros y paginación de usuarios
La ruta `/admin/users` SHALL mostrar una tabla paginada de 10 filas por página con la columna `name`; los usuarios con `blocked` verdadero SHALL mostrarse en rojo en la tabla de escritorio. Los filtros SHALL ser nombre, territorio, área, rol, "Sin Área" y "Bloqueado". Al aplicar filtros se consulta `GET /admin_user/user` con `page` y `limit` y los filtros con valor. Al desmontar el listado se limpian filtros, datos y página.

#### Scenario: Listado inicial
- **WHEN** el usuario entra a `/admin/users`
- **THEN** se consulta `GET /admin_user/user` con `page=1` y `limit=10` y se muestra "Usuarios del sistema con rol administrador o despachador."

#### Scenario: Filtrar por nombre
- **WHEN** el usuario escribe un nombre y pulsa Enter o Buscar
- **THEN** se consulta `GET /admin_user/user` con `name=<valor>` y `page=1`, y la paginación vuelve a la primera página

#### Scenario: Activación de "Sin área"
- **WHEN** el usuario marca "Sin Área"
- **THEN** los campos territorio y área se limpian y quedan deshabilitados, y la consulta incluye `no_area=true`

#### Scenario: Filtro por bloqueados
- **WHEN** el usuario marca "Bloqueado" y busca
- **THEN** la consulta incluye `blocked=true`

#### Scenario: Paginación y resumen de filtros
- **WHEN** hay más de 10 resultados o hay filtros activos
- **THEN** se muestran los controles de página y un resumen de los filtros aplicados con opción de limpiarlos

### Requirement: Alta de usuario mediante asistente
La ruta `/admin/users/new` SHALL guiar la creación en tres pasos: "Datos generales", "Áreas que despacha" y "Grupos de intervención". El paso 1 SHALL crear el usuario con `POST /admin_user/user`; los pasos siguientes SHALL asociar áreas/grupos al usuario creado. Al finalizar SHALL mostrarse "Registro creado." y volver al listado. Si se abandona el asistente tras crear el registro y antes de terminar, SHALL eliminarse el usuario parcial sin notificación.

#### Scenario: Creación completa
- **WHEN** el usuario completa los pasos 1 a 3 y pulsa "Terminar"
- **THEN** se muestra la notificación "Registro creado.", se refresca el listado y se navega a `/admin/users`

#### Scenario: Abandono del asistente
- **WHEN** el usuario sale del asistente después de crear el registro en el paso 1 pero antes de finalizar
- **THEN** se envía `DELETE /admin_user/user/:id` del registro parcial sin esperar confirmación ni mostrar mensaje

### Requirement: Detalle y edición de usuario
La ruta `/admin/users/:id` SHALL mostrar Estado (`registration_key` solo si existe), Nombre, Usuario, Email, listas de Áreas y grupos de intervención (o `-` si están vacías) y acciones Editar, Áreas que despacha, Grupos de intervención, Bloquear/Desbloquear, Eliminar (solo si `deletable`) y Metadatos. La edición SHALL precargar `first_name`, `last_name`, `username` y `email`, exigir los cuatro campos con "Este campo no puede estar vacío" y guardar con `PUT /admin_user/user/:id`.

#### Scenario: Ver detalle
- **WHEN** se abre `/admin/users/:id` con un usuario existente
- **THEN** se consulta `GET /admin_user/user/:id` y se muestran sus datos, asociaciones y acciones permitidas

#### Scenario: Validación de edición incompleta
- **WHEN** el usuario intenta guardar la edición con algún campo obligatorio vacío
- **THEN** se muestra "Este campo no puede estar vacío" en los campos vacíos y no se envía la petición

#### Scenario: Guardado de edición
- **WHEN** la edición es válida y el servidor responde HTTP 200 con `{ updated }`
- **THEN** se refrescan el detalle y el listado y se vuelve al detalle del usuario

#### Scenario: Errores de validación al editar usuario
- **WHEN** el servidor responde HTTP 422 con `{ errors }` al guardar la edición
- **THEN** los errores se muestran por campo en el formulario sin navegar

### Requirement: Asociación de áreas y grupos de intervención
Los formularios de áreas y grupos SHALL mostrar los catálogos correspondientes como casillas. Cada cambio SHALL persistirse automáticamente: al marcar se envía `POST /admin_user/areas` o `POST /admin_user/grupos` con `{ usuario_id, area_id|grupo_id }`; al desmarcar se envía `DELETE` con ese mismo objeto como cuerpo JSON directo (no envuelto en `data`). Después de cada cambio SHALL refrescarse el detalle.

#### Scenario: Asignar área
- **WHEN** el usuario marca un área para un usuario
- **THEN** se envía `POST /admin_user/areas` con `usuario_id` y `area_id`, se refresca el usuario y la casilla queda marcada

#### Scenario: Quitar grupo de intervención
- **WHEN** el usuario desmarca un grupo de intervención
- **THEN** se envía `DELETE /admin_user/grupos` con `usuario_id` y `grupo_id` como cuerpo JSON y se refresca el usuario

### Requirement: Bloqueo/desbloqueo y eliminación de usuarios
Bloquear/Desbloquear SHALL enviar `PUT /admin_user/user/:id` con `registration_key` `blocked` o cadena vacía, mostrar "Registro bloqueado." o "Registro desbloqueado." y refrescar lista y detalle. Eliminar SHALL confirmarse en un diálogo y enviar `DELETE /admin_user/user/:id`; si el servidor responde HTTP 200 con `{ deleted }` SHALL mostrar "Registro eliminado.", refrescar la lista y volver al listado; cerrar sin eliminar SHALL volver al detalle.

#### Scenario: Bloquear usuario
- **WHEN** el usuario pulsa "Bloquear" en el detalle de un usuario no bloqueado
- **THEN** se muestra el diálogo de confirmación y, al confirmar, se envía `PUT` con `registration_key: 'blocked'`, se muestra "Registro bloqueado." y se refresca la vista

#### Scenario: Desbloquear usuario
- **WHEN** el usuario pulsa "Desbloquear" en el detalle de un usuario bloqueado
- **THEN** se envía `PUT` con `registration_key: ''`, se muestra "Registro desbloqueado." y se refresca la vista

#### Scenario: Eliminar usuario
- **WHEN** el usuario pulsa "Eliminar" en un usuario con `deletable` y confirma en el diálogo
- **THEN** se envía `DELETE /admin_user/user/:id`, el servidor responde `{ deleted }`, se muestra "Registro eliminado.", se refresca el listado y se navega a `/admin/users`

#### Scenario: Cancelar eliminación
- **WHEN** el usuario cierra el diálogo de eliminación sin confirmar
- **THEN** no se envía ninguna petición y se vuelve al detalle del usuario

#### Scenario: Eliminación no disponible
- **WHEN** el usuario tiene `deletable` falso
- **THEN** la acción Eliminar no se ofrece en el menú del detalle

### Requirement: Metadatos de usuario
La acción Metadatos SHALL mostrar una vista hija bajo el detalle (no un diálogo) titulada "Metadatos" con Creado por, Creado en, Modificado por y Modificado en, mostrando `-` cuando el dato no exista.

#### Scenario: Ver metadatos
- **WHEN** el usuario abre Metadatos desde el detalle
- **THEN** se muestran los cuatro campos de auditoría o `-` en los ausentes

### Requirement: Contrato del listado de usuarios en el backend
`GET /admin_user/user` SHALL devolver `{ data, meta }` con filas como objetos `{ id, name, registration_key }` (excluyendo `id` 1). SHALL aceptar `name`, `no_area`, `area`, `territorio`, `group`, `blocked`, `page` y `limit`; cuando recibe `page` y `limit` SHALL paginar en servidor y añadir a `meta` los campos `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`. Para `administrador_territorial` SHALL devolver solo usuarios de sus áreas o sin área creados por él.

#### Scenario: Listado con alcance territorial
- **WHEN** un `administrador_territorial` consulta el listado sin filtros
- **THEN** el backend devuelve `{ data, meta }` con solo los usuarios que comparten sus áreas o los creados por él sin área, cada uno como objeto con nombre

#### Scenario: Filtro por bloqueados
- **WHEN** la consulta incluye `blocked=true`
- **THEN** el backend filtra los usuarios cuyo `registration_key` es `blocked`

#### Scenario: Listado paginado
- **WHEN** la consulta incluye `page=2` y `limit=10`
- **THEN** el backend devuelve solo las filas de esa página y `meta` incluye `total`, `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`

### Requirement: Reglas de mutación de usuarios en el backend
`POST`, `PUT` y `DELETE /admin_user/user` y las mutaciones de áreas y grupos SHALL exigir rol `administrador` o `administrador_territorial`, respondiendo HTTP 401/403 con JSON `{ message }` si falta sesión o rol. `POST /admin_user/user` SHALL insertar el usuario, añadirle la membresía `despachador` y responder HTTP 201 con `{ id }`; `PUT` SHALL responder HTTP 200 con `{ updated }`; `DELETE` SHALL responder HTTP 200 con `{ deleted }` o HTTP 405 con JSON `{ message }` si el usuario está referenciado en asignaciones. Los errores de validación SHALL responder HTTP 422 con `{ errors }`; las asociaciones `POST` responderán HTTP 201 con `{ id }` y `DELETE` HTTP 200 con `{ deleted }`. `GET /admin_user/user/:id` SHALL devolver un objeto con áreas, grupos, `deletable` y nombres de auditoría.

#### Scenario: Alta de usuario en el backend
- **WHEN** se crea un usuario mediante `POST /admin_user/user`
- **THEN** el backend inserta el registro, le asigna la membresía `despachador` y responde HTTP 201 con `{ id }`

#### Scenario: Validación rechazada al crear o editar usuario
- **WHEN** los datos enviados a `POST` o `PUT /admin_user/user` no pasan las validaciones
- **THEN** el backend responde HTTP 422 con `{ errors: { campo: [mensajes] } }`

#### Scenario: Eliminar usuario referenciado
- **WHEN** se intenta eliminar un usuario con asignaciones creadas o modificadas por él
- **THEN** el backend responde HTTP 405 con JSON `{ message }` de regla de integridad

#### Scenario: Mutación sin rol administrativo
- **WHEN** un usuario sin rol administrativo intenta crear, editar o eliminar un usuario
- **THEN** el backend responde HTTP 403 con JSON `{ message }` `Forbidden.`
