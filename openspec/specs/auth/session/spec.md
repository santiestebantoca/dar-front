# auth/session Specification

## Purpose

Define el acceso a la aplicación mediante login de usuario o de destinatario, la restauración y cierre de sesión, las guardias de navegación por tipo de usuario, la personificación y la expiración por inactividad.

## Requirements

### Requirement: Login de usuario y de destinatario
La pantalla `/auth/login` SHALL ofrecer un interruptor "Buzón del destinatario" persistido en `localStorage` bajo `dar_views_auth_login_type`; al activarlo usa los campos Teléfono y Pin, y al desactivarlo Usuario y Contraseña. Al cambiar el interruptor se limpian ambos campos. El envío SHALL validar que ambos campos tengan valor con el mensaje "Valor requerido" y enviar `POST /auth/login` con `{ username, password, destinatario }`.

#### Scenario: Login de usuario válido
- **WHEN** el usuario completa usuario y contraseña y pulsa "Iniciar Sesión" con el interruptor desactivado
- **THEN** se envía `POST /auth/login` con `destinatario: false` y, si la respuesta es un usuario, se navega a `next` o a `/home`

#### Scenario: Login de destinatario válido
- **WHEN** el destinatario completa teléfono y pin con el interruptor activado y el servidor devuelve un usuario con `destinatario` verdadero
- **THEN** se navega a `next` (si no es `/index`) o a la ruta `buzon` según el interruptor activado (el campo `destinatario` de la respuesta solo decide la redirección a `/auth/unauthorized`)

#### Scenario: Campos vacíos
- **WHEN** se pulsa "Iniciar Sesión" con alguno de los campos vacío
- **THEN** se muestra "Valor requerido" en los campos vacíos y no se envía la petición

#### Scenario: Credenciales inválidas
- **WHEN** el servidor rechaza el login o la respuesta no contiene un usuario válido
- **THEN** se muestra la notificación "Credenciales no válidas." y no se navega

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

### Requirement: Restricción de destinatarios no autorizados
Si la respuesta de login de un destinatario tiene `destinatario` verdadero y además `activo` o `clave` son falsos, la aplicación SHALL navegar a `/auth/unauthorized` en lugar del buzón. El backend no valida esos campos; la restricción es solo de navegación. Esa página SHALL explicar la causa de la restricción.

#### Scenario: Destinatario sin clave
- **WHEN** un destinatario inicia sesión con `clave` falsa
- **THEN** se muestra "Operario sin clave en DAR!" junto con la instrucción de enviar un SMS al 7487 con `clave:su clave de operario`

#### Scenario: Destinatario inactivo
- **WHEN** un destinatario inicia sesión con `activo` falso y `clave` verdadera
- **THEN** se muestra "Operario no activo en DAR!" y el texto de contacto con su despachador

### Requirement: Restauración de sesión y guardias de navegación
La aplicación SHALL usar historial hash (`#/...`). Las rutas con `meta.requiresAuth` SHALL exigir sesión restaurada mediante `GET /auth/login` cuando el estado de autenticación aún no se conoce. Las rutas con `meta.buzon` SHALL exigir `authUser.destinatario`; el resto SHALL exigir `authUser.username`. Sin sesión se redirige a `auth-login` conservando `next=to.fullPath`.

#### Scenario: Navegación inicial a ruta protegida sin sesión
- **WHEN** el navegador entra directamente a una ruta protegida y no hay usuario autenticado
- **THEN** la aplicación consulta `GET /auth/login`; si no hay sesión redirige a `auth-login` con el parámetro `next` igual a la ruta solicitada

#### Scenario: Usuario intenta entrar al buzón
- **WHEN** un usuario sin condición de destinatario navega a una ruta con `meta.buzon`
- **THEN** se le redirige a `auth-login`

#### Scenario: Destinatario intenta entrar a ruta de usuario
- **WHEN** un destinatario sin `username` navega a una ruta protegida que no es de buzón
- **THEN** se le redirige a `auth-login`

#### Scenario: Ruta inexistente
- **WHEN** se navega a una ruta no registrada
- **THEN** se muestra la vista "No Encontrado" con enlace a Inicio, sin exigir autenticación

### Requirement: Cierre de sesión y expiración de sesión
Las rutas `auth-login`, `auth-logout` y `auth-expired` SHALL cerrar la sesión activa tras cada navegación, enviando `DELETE /auth/login` si había sesión. El backend SHALL registrar el cierre con origen `auth` (usuario) o `auth_dest` (destinatario) y expirar la sesión a las 10 horas. `auth-logout` SHALL mostrar "Sesión terminada por el usuario." y un botón "Iniciar sesión". `auth-expired` SHALL mostrar "Tiempo de sesión expirado." y un botón "Continuar trabajando" que navega al parámetro `next`.

#### Scenario: Cierre de sesión manual
- **WHEN** el usuario elige "Cerrar sesión" y llega a `auth-logout`
- **THEN** se dispara `DELETE /auth/login` y se muestra el mensaje de sesión terminada con el botón de inicio de sesión

#### Scenario: Sesión expirada conserva destino
- **WHEN** se navega a `/auth/expired` sin parámetro `next`
- **THEN** la ruta se reemplaza agregando `next` con la ruta anterior y el botón "Continuar trabajando" enlaza a ese destino

### Requirement: Personificación de usuarios
La ruta `/auth/impersonate` SHALL mostrar los datos del usuario actual y, si `can_impersonate` es verdadero, un buscador que consulta `GET /auth/users?name=...` y lista usuarios con acción "Personificar" (excepto el propio usuario). Personificar SHALL enviar `POST /auth/impersonate/:id` y recargar la página. Si el usuario está personificado (`is_impersonating`) SHALL mostrar la acción "Usuario anterior" que envía `POST /auth/impersonate/0` y recarga.

#### Scenario: Búsqueda de usuario a personificar
- **WHEN** el usuario con `can_impersonate` escribe un nombre en "Buscar usuario"
- **THEN** se consulta `GET /auth/users` con `name` y se listan los nombres encontrados; al expandir cada uno se muestran usuario, área y botón "Personificar" si su id es distinto al actual (en móvil, solo icono)

#### Scenario: Restaurar usuario anterior
- **WHEN** un usuario personificado pulsa "Usuario anterior"
- **THEN** se envía `POST /auth/impersonate/0` y luego se recarga la ventana

#### Scenario: Usuario sin permiso de personificar
- **WHEN** un usuario con `can_impersonate` falso abre la personificación
- **THEN** el buscador no se muestra y se indica "(no puede personificar)"

### Requirement: Consulta de usuarios y permiso de personificación
`GET /auth/users` SHALL devolver `{ data: [{ id, name, username }], meta: { total } }` con hasta 10 filas de `usuario` cuando recibe `name` (filtro `contains`) y todas las filas cuando no lo recibe. `can_impersonate` SHALL ser verdadero solo para una sesión de usuario con membresía `administrador`. Si el usuario no puede personificar, `POST /auth/impersonate/:id` SHALL forzar el identificador `0`.

#### Scenario: Búsqueda sin nombre
- **WHEN** se consulta `GET /auth/users` sin parámetro `name`
- **THEN** el backend devuelve `{ data, meta }` con todos los registros de la vista `usuario` como objetos con nombre

#### Scenario: Administrador territorial intenta personificar
- **WHEN** un `administrador_territorial` sin membresía `administrador` abre la personificación
- **THEN** `can_impersonate` es falso y no se muestra el buscador

### Requirement: Permiso de web2py para personificar
Al personificar a un usuario distinto del actual y de `0`, `auth.impersonate` SHALL exigir `auth.has_permission('impersonate', 'auth_user', user_id)`, que requiere una fila de `auth_permission` con `name='impersonate'`, `table_name='auth_user'` y `record_id` igual a `0` o al del objetivo para un grupo del usuario de sesión. La aplicación SHALL NOT aprovisionar esa fila; sin ella la petición responde HTTP 403 `Forbidden` aunque `can_impersonate` sea verdadero.

#### Scenario: Personificar sin permiso en auth_permission
- **WHEN** un administrador con `can_impersonate` verdadero sin fila `impersonate` sobre `auth_user` para sus grupos invoca `POST /auth/impersonate/<id>` con un id distinto de `0` y del actual
- **THEN** `auth.impersonate` responde HTTP 403 `Forbidden` y la sesión permanece en el administrador

#### Scenario: Personificar con permiso global
- **WHEN** existe una fila `impersonate` sobre `auth_user` con `record_id` `0` para un grupo del administrador y este invoca `POST /auth/impersonate/<id>` de un usuario existente
- **THEN** la sesión pasa a ser la del usuario objetivo y se registra el evento de personificación

#### Scenario: Personificar objetivo inexistente
- **WHEN** el usuario tiene el permiso y envía `POST /auth/impersonate/<id>` de un id inexistente
- **THEN** el backend responde HTTP 401 `Not Authorized` y no cambia la sesión

#### Scenario: Restaurar sesión sin permiso de impersonate
- **WHEN** un usuario personificado envía `POST /auth/impersonate/0` y su usuario original no tiene fila `impersonate`
- **THEN** se restaura la sesión original sin exigir ese permiso

### Requirement: Efecto de check_usuario_area al personificar y restaurar
`auth.impersonate` SHALL ejecutar `auth.settings.login_onaccept` al personificar y al restaurar; el callback `check_usuario_area` elimina el registro `auth_user` del usuario actual y cierra la sesión si no tiene filas en `usuario_area`. El login personalizado (`POST /auth/login`) usa `auth.login_user` y SHALL NOT ejecutar `login_onaccept`.

#### Scenario: Personificar un usuario sin área
- **WHEN** un administrador con permiso personifica a un usuario sin filas en `usuario_area`
- **THEN** `check_usuario_area` elimina el registro `auth_user` del objetivo y ejecuta logout, de modo que la respuesta es `null`

#### Scenario: Restaurar un administrador sin área
- **WHEN** un usuario personificado restaura con `POST /auth/impersonate/0` y el administrador original no tiene filas en `usuario_area`
- **THEN** `check_usuario_area` elimina el registro `auth_user` del administrador original y cierra la sesión

#### Scenario: Login normal sin callback de área
- **WHEN** un usuario sin filas en `usuario_area` inicia sesión con `POST /auth/login`
- **THEN** `login_bare` llama a `auth.login_user` sin ejecutar `login_onaccept`, la sesión se crea y el registro `auth_user` no se elimina

### Requirement: Expiración por inactividad en escritorio
En vistas con ancho mínimo de 768px la aplicación SHALL expirar la sesión tras 15 minutos sin actividad del usuario. La actividad incluye `mousemove`, `mousedown`, `keydown` y `touchstart` y solo se vigila a partir de los 5 minutos. A los 10,5 minutos sin actividad SHALL mostrarse un backdrop de advertencia. Al expirar SHALL navegarse a `auth-expired`. Cualquier respuesta HTTP exitosa SHALL reiniciar el temporizador.

#### Scenario: Inactividad total
- **WHEN** pasan 15 minutos sin eventos de usuario ni respuestas exitosas del servidor en escritorio
- **THEN** se navega a `auth-expired`

#### Scenario: Actividad tras el periodo inicial
- **WHEN** el usuario interactúa después de 5 minutos de inactividad
- **THEN** el temporizador se reinicia y se deja de escuchar actividad hasta volver a cumplirse el periodo inicial

#### Scenario: Dispositivo móvil
- **WHEN** la vista mide menos de 768px de ancho
- **THEN** el temporizador de inactividad no se monta y no se expulsa al usuario por inactividad

#### Scenario: Respuesta exitosa del servidor
- **WHEN** cualquier petición HTTP responde con éxito
- **THEN** el temporizador de inactividad se reinicia
