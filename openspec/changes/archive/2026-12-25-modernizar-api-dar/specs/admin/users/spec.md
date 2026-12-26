# Spec Delta

## MODIFIED Requirements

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
