# Spec Delta

## MODIFIED Requirements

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
