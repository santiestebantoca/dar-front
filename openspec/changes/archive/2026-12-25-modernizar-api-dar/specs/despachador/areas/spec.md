# Spec Delta

## MODIFIED Requirements

### Requirement: Contrato del backend de áreas e historial
`GET /despachador/areas` SHALL exigir membresía `despachador` y devolver `{ data, meta: { total } }` con objetos `{ id, nombre, automatico, territorio_id, territorio_nombre, territorio_orden }` de `area_usuario` del usuario, con `automatico` como booleano; `PUT /despachador/areas/:id` SHALL exigir membresía y área en alcance, actualizar `area`, registrar el cambio en `area_automatico_log` y responder HTTP 200 con `{ updated }`; `GET /despachador/area_automatico_log/:id` SHALL devolver las últimas 10 filas como `{ data: [objetos con nombre], meta: { total } }`; `GET /despachador/grupos` SHALL ejecutar `grupos(usuario)` y devolver `{ data: [{ nombre, descripcion }], meta: { total } }`. Los errores de sesión, permiso y alcance SHALL responder HTTP 401/403 con JSON `{ message }`; las validaciones HTTP 422 con `{ errors }`.

#### Scenario: Actualizar área fuera de alcance
- **WHEN** un despachador intenta actualizar un área que no está en su `usuario_area`
- **THEN** el backend responde HTTP 403 con JSON `{ message }` `Forbidden.`

#### Scenario: Historial limitado a diez operaciones
- **WHEN** se consulta el historial de un área con más de 10 cambios
- **THEN** el backend devuelve las 10 filas más recientes ordenadas de forma descendente como objetos con nombre en `{ data, meta }`

#### Scenario: Grupos del despachador
- **WHEN** el despachador inicia el módulo y se consulta `/despachador/grupos`
- **THEN** el backend ejecuta el procedimiento `grupos` con el id del usuario de la sesión y devuelve `{ data: [{ nombre, descripcion }], meta: { total } }`
