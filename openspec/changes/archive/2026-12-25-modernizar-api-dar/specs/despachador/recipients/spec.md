# Spec Delta

## MODIFIED Requirements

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
