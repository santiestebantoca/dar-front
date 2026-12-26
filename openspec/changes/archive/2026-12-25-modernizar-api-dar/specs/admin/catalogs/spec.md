# Spec Delta

## MODIFIED Requirements

### Requirement: Alcance y autorización de catálogos administrativos
Los endpoints `GET /admin/areas_administradas`, `/admin/territorios_administrados`, `/admin/grupos`, `/admin/smsgrupos` y `/admin/authgroup` SHALL exigir rol `administrador` o `administrador_territorial` y responder HTTP 401 con JSON `{ message }` sin sesión o HTTP 403 con JSON `{ message }` con otro rol. Cada endpoint SHALL devolver `{ data: [objetos con nombre], meta: { total } }`. Para `administrador` todas las áreas y territorios están disponibles; para `administrador_territorial` solo los asociados a `usuario_area` del usuario. `/admin/grupos` SHALL devolver cada grupo con el nombre compuesto `nombre + ' - ' + descripcion` además de `id` y `descripcion`.

#### Scenario: Administrador territorial consulta catálogos de alcance
- **WHEN** un `administrador_territorial` inicia sesión y se consultan áreas y territorios administrados
- **THEN** el backend devuelve `{ data, meta }` con solo las áreas y territorios vinculados a sus registros de `usuario_area` como objetos con nombre

#### Scenario: Rol no administrativo consulta áreas
- **WHEN** un usuario sin rol `administrador` ni `administrador_territorial` consulta `/admin/areas_administradas`
- **THEN** el backend responde HTTP 403 con JSON `{ message }`

#### Scenario: Petición sin sesión a catálogos
- **WHEN** una petición sin sesión consulta un catálogo administrativo
- **THEN** el backend responde HTTP 401 con JSON `{ message }`
