# Spec Delta

## MODIFIED Requirements

### Requirement: Contrato de los endpoints del buzón
`GET /buzon/claves` SHALL requerir sesión y devolver `{ data: [{ id, clave, tipo_clave, descripcion }], meta: { total } }`. `GET /buzon/pending` SHALL requerir sesión, aceptar `atelefono` opcional (por defecto `auth.user.telefono`) y devolver `{ ra, tp }` contando folios RA e ids TP distintos con `buzon_deshabilitado` no verdadero. `GET /buzon/asignaciones` SHALL requerir sesión, aceptar `destinatario_id` opcional y devolver `{ ra: [{ territorio, area, zona, central }], tp: [{ territorio, area, zona }] }` con objetos con nombre. Las peticiones sin sesión SHALL responder HTTP 401 con JSON `{ message }`.

#### Scenario: Contadores de pendientes
- **WHEN** el destinatario consulta `GET /buzon/pending`
- **THEN** el backend cuenta folios RA e ids TP distintos de su teléfono excluyendo los registros con buzón deshabilitado

#### Scenario: Consulta con teléfono distinto
- **WHEN** la petición incluye `atelefono` con otro número
- **THEN** el backend calcula los contadores para ese número

#### Scenario: Asignaciones del destinatario
- **WHEN** se consulta `GET /buzon/asignaciones` sin `destinatario_id`
- **THEN** el backend devuelve las filas RA y TP del destinatario de la sesión como objetos con nombre en `{ ra, tp }`
