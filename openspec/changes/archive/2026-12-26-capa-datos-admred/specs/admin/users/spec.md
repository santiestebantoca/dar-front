# Spec Delta

## MODIFIED Requirements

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
