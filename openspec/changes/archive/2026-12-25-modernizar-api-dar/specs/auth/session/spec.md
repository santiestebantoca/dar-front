# Spec Delta

## MODIFIED Requirements

### Requirement: Reglas de autenticación del backend
`POST /auth/login` SHALL devolver el objeto de sesión en HTTP 200 o, si las credenciales no son válidas, HTTP 401 con JSON `{ message: "Credenciales no válidas." }`. Para destinatario SHALL exigir teléfono y pin numéricos, pin coincidente y pertenencia al smsgrupo 1; en local SHALL omitir pin y smsgrupo. Para usuario SHALL exigir existencia en `auth_user`, `registration_key` vacío o nulo y LDAP fuera de local; en local SHALL omitir contraseña y `registration_key`. El backend SHALL NOT comprobar `activo` ni `clave` del destinatario. `GET /auth/login` SHALL devolver el objeto de sesión o `null` en HTTP 200 y `DELETE /auth/login` SHALL cerrar la sesión y devolver `null` en HTTP 200.

#### Scenario: Destinatario fuera del grupo SMS crítico
- **WHEN** un destinatario con pin correcto no pertenece al smsgrupo 1 e inicia sesión
- **THEN** el backend no crea sesión, responde HTTP 401 con `{ message: "Credenciales no válidas." }` y la pantalla muestra "Credenciales no válidas."

#### Scenario: Usuario bloqueado
- **WHEN** un usuario con `registration_key` no vacío intenta iniciar sesión fuera de una petición local
- **THEN** el backend no inicia sesión, responde HTTP 401 con `{ message: "Credenciales no válidas." }` y la pantalla muestra "Credenciales no válidas."

#### Scenario: Petición local
- **WHEN** la petición proviene de `request.is_local`
- **THEN** el backend inicia sesión de usuario sin validar contraseña ni `registration_key` o de destinatario sin validar pin ni pertenencia al smsgrupo 1

### Requirement: Consulta de usuarios y permiso de personificación
`GET /auth/users` SHALL devolver `{ data: [{ id, name, username }], meta: { total } }` con hasta 10 filas de `usuario` cuando recibe `name` (filtro `contains`) y todas las filas cuando no lo recibe. `can_impersonate` SHALL ser verdadero solo para una sesión de usuario con membresía `administrador`. Si el usuario no puede personificar, `POST /auth/impersonate/:id` SHALL forzar el identificador `0`.

#### Scenario: Búsqueda sin nombre
- **WHEN** se consulta `GET /auth/users` sin parámetro `name`
- **THEN** el backend devuelve `{ data, meta }` con todos los registros de la vista `usuario` como objetos con nombre

#### Scenario: Administrador territorial intenta personificar
- **WHEN** un `administrador_territorial` sin membresía `administrador` abre la personificación
- **THEN** `can_impersonate` es falso y no se muestra el buscador
