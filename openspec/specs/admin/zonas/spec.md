# admin/zonas Specification

## Purpose

Describe la gestión administrativa de zonas: listado filtrado y paginado, alta, detalle con datos del área y territorio, edición, metadatos y eliminación.

## Requirements

### Requirement: Listado, filtros y paginación de zonas
La ruta `/admin/zonas` SHALL mostrar una tabla paginada de 10 filas por página con `nombre` y `descripcion`, mostrando `nombre - descripcion`. Los filtros SHALL ser nombre, descripción, territorio y área. Al aplicar filtros se consulta `GET /admin_zonas/zonas` con `page` y `limit` y los filtros con valor. Al desmontar el listado se limpian filtros, datos y página.

#### Scenario: Listado inicial de zonas
- **WHEN** el usuario entra a `/admin/zonas`
- **THEN** se consulta `GET /admin_zonas/zonas` con `page=1` y `limit=10` y se muestra la tabla de zonas y la explicación sobre la equivalencia de nombres con SIPREC

#### Scenario: Filtrar por descripción y área
- **WHEN** el usuario completa descripción y área y envía el filtro
- **THEN** la consulta incluye `descripcion=<valor>` y `area=<id>`, usa `page=1` y vuelve a la página 1

#### Scenario: Limpiar filtros
- **WHEN** el usuario pulsa el botón de limpiar filtros
- **THEN** el formulario y los criterios aplicados se vacían y se recarga la primera página sin filtros

### Requirement: Alta de zona
La ruta `/admin/zonas/new` SHALL mostrar un formulario único con Nombre, Descripción, Territorio y Área, donde el área se filtra por el territorio seleccionado. Nombre y área SHALL ser obligatorios con mensajes "Este campo no puede estar vacío" y "Seleccione un valor". Al guardar SHALL enviarse `POST /admin_zonas/zonas` con `{ area_id, nombre, descripcion }`; si el servidor responde HTTP 201 con `{ id }` SHALL mostrarse "Registro creado.", refrescarse el listado y volver a `/admin/zonas`.

#### Scenario: Crear zona válida
- **WHEN** el usuario completa nombre y área y pulsa "Guardar"
- **THEN** se crea la zona, el servidor responde HTTP 201 con `{ id }`, se muestra "Registro creado." y se vuelve al listado

#### Scenario: Zona sin nombre
- **WHEN** el usuario intenta guardar sin nombre
- **THEN** se muestra "Este campo no puede estar vacío" y no se envía la petición

#### Scenario: Zona sin área
- **WHEN** el usuario intenta guardar sin seleccionar área
- **THEN** se muestra "Seleccione un valor" y no se envía la petición

#### Scenario: Error de validación del servidor
- **WHEN** el servidor responde HTTP 422 con `{ errors }` al crear una zona
- **THEN** los errores se muestran junto a los campos correspondientes y no se navega

### Requirement: Detalle y edición de zona
La ruta `/admin/zonas/:id` SHALL mostrar Nombre, Descripción, "Pertenece al Área" con el nombre del área, "Descripción del Área" y "El Área pertenece al territorio", además de acciones Editar, Eliminar y Metadatos. La edición SHALL permitir modificar únicamente Nombre y Descripción, con Nombre obligatorio, y guardar con `PUT /admin_zonas/zonas/:id`; al recibir HTTP 200 con `{ updated }` SHALL refrescarse el detalle y el listado y volver al detalle.

#### Scenario: Ver detalle de zona
- **WHEN** el usuario abre `/admin/zonas/:id`
- **THEN** se consulta `GET /admin_zonas/zonas/:id` y se muestran los datos de la zona y de su área y territorio

#### Scenario: Editar zona
- **WHEN** el usuario modifica nombre o descripción y guarda con nombre no vacío
- **THEN** se envía `PUT /admin_zonas/zonas/:id` con `{ nombre, descripcion }`, el servidor responde `{ updated }`, se refrescan detalle y listado y se vuelve al detalle

#### Scenario: Editar zona sin nombre
- **WHEN** el usuario intenta guardar la edición con nombre vacío
- **THEN** se muestra "Este campo no puede estar vacío" y no se envía la petición

#### Scenario: Error de validación al editar zona
- **WHEN** el servidor responde HTTP 422 con `{ errors }` al guardar la edición
- **THEN** los errores se muestran por campo en el formulario sin navegar

### Requirement: Eliminación de zona
La acción Eliminar del detalle SHALL abrir un diálogo que advierte "Va a eliminar la zona {nombre}. Se perderán todos los datos asociados a esta." y al confirmar envía `DELETE /admin_zonas/zonas/:id`. Si el servidor responde HTTP 200 con `{ deleted }` SHALL mostrarse "Registro eliminado.", refrescarse el listado y volver a `/admin/zonas`. Si se cierra sin confirmar SHALL volver al detalle.

#### Scenario: Eliminar zona confirmada
- **WHEN** el usuario pulsa "Eliminar" y confirma en el diálogo
- **THEN** se envía `DELETE`, el servidor responde `{ deleted }`, se muestra "Registro eliminado.", se refresca el listado y se navega a `/admin/zonas`

#### Scenario: Cancelar eliminación de zona
- **WHEN** el usuario cierra el diálogo sin eliminar
- **THEN** no se envía petición y se vuelve al detalle de la zona

### Requirement: Metadatos de zona
La acción Metadatos SHALL mostrar una vista hija bajo el detalle (no un diálogo) titulada "Metadatos" con Creado por, Creado en, Modificado por y Modificado en, mostrando `-` cuando el dato no exista.

#### Scenario: Ver metadatos de zona
- **WHEN** el usuario abre Metadatos desde el detalle de una zona
- **THEN** se muestran los cuatro campos de auditoría o `-` en los ausentes

### Requirement: Contrato del backend de zonas
`GET /admin_zonas/zonas` SHALL devolver `{ data, meta }` con filas como objetos `{ id, nombre, descripcion }`, filtrables por `nombre`, `descripcion`, `area`, `territorio`, `page` y `limit`; cuando recibe `page` y `limit` SHALL paginar en servidor y añadir a `meta` los campos `page`, `limit`, `totalPages`, `hasNext` y `hasPrev`, limitando el alcance del `administrador_territorial` a sus áreas. `POST`, `PUT` y `DELETE` SHALL exigir rol `administrador` o `administrador_territorial` y alcance por área, respondiendo HTTP 201 `{ id }`, HTTP 200 `{ updated }` o `{ deleted }`, y HTTP 422 `{ errors }` ante validaciones fallidas; los errores de sesión, permiso y alcance SHALL ser HTTP 401/403 con JSON `{ message }`. `GET /admin_zonas/zonas/:id` SHALL devolver la zona como objeto con su área, territorio y nombres de auditoría.

#### Scenario: Listado de zonas con alcance territorial
- **WHEN** un `administrador_territorial` consulta el listado de zonas
- **THEN** el backend solo incluye zonas cuyas áreas están asociadas al usuario, como objetos con nombre en `{ data, meta }`

#### Scenario: Editar zona fuera de alcance
- **WHEN** un `administrador_territorial` intenta editar o eliminar una zona de un área no asociada
- **THEN** el backend responde HTTP 403 con JSON `{ message }` `Forbidden.`

#### Scenario: Detalle de zona enriquecido
- **WHEN** se consulta `GET /admin_zonas/zonas/:id`
- **THEN** la respuesta es un objeto con los datos de la zona, su área, el nombre del territorio y los nombres de `created_by` y `modified_by`

#### Scenario: Validación rechazada al guardar zona
- **WHEN** los datos de alta o edición de una zona no pasan las validaciones
- **THEN** el backend responde HTTP 422 con `{ errors: { campo: [mensajes] } }`
