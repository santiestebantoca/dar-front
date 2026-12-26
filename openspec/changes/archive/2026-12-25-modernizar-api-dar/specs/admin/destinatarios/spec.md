# Spec Delta

## MODIFIED Requirements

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
