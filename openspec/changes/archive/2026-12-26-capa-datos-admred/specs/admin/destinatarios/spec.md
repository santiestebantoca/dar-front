# Spec Delta

## MODIFIED Requirements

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
