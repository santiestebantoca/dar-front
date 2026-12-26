# app/shell Specification

## Purpose

Describe el entorno común de la aplicación: inicio por rol, cabecera y widgets de usuario, accesos informativos del login, presentación inicial, notificaciones globales, indicador de carga y configuración común de las peticiones HTTP.

## Requirements

### Requirement: Página de inicio por rol
La ruta `/index` (destino de `/home` y `/`) SHALL mostrar el título "Inicio", el saludo "Bienvenido" y tarjetas de acceso: "Administrador" si `admin` o `admin_territorial` es verdadero, "Despachador" si `despachador` es verdadero y "Dashboard" únicamente si `admin` es verdadero. Si ningún indicador es verdadero, la rejilla queda vacía.

#### Scenario: Usuario administrador
- **WHEN** un usuario con `admin` verdadero entra a `/index`
- **THEN** ve los accesos "Administrador", "Despachador" si aplica y "Dashboard"

#### Scenario: Usuario administrador territorial
- **WHEN** un usuario solo con `admin_territorial` verdadero entra a `/index`
- **THEN** ve "Administrador" y no ve "Dashboard"

#### Scenario: Usuario despachador
- **WHEN** un usuario solo con `despachador` verdadero entra a `/index`
- **THEN** ve únicamente el acceso "Despachador"

### Requirement: Cabecera y menú de usuario
Las pantallas de Inicio, Buzón y Despachador SHALL usar una cabecera con título configurables, botón de información y menú de cuenta. El menú SHALL mostrar nombre y usuario, la alerta "Personificado" si corresponde, "Cerrar sesión" y "Personificar" solo si `can_impersonate` o `is_impersonating` son verdaderos. Administración y Dashboard SHALL mostrar un menú lateral con nombre de usuario, "Cerrar sesión", "Personificar" cuando aplique y un botón de retorno a Inicio.

#### Scenario: Abrir menú de cuenta
- **WHEN** un usuario autenticado pulsa el icono de cuenta en la cabecera
- **THEN** se muestran su nombre, username y las acciones de sesión disponibles según sus permisos

#### Scenario: Menú lateral en Administración y Dashboard
- **WHEN** el usuario autenticado está en `/admin` o `/dashboard`
- **THEN** dispone de navegación lateral, acceso a Inicio y diálogo de cuenta con cierre de sesión

### Requirement: Diálogo de información y accesos del login
La aplicación SHALL consultar `GET /info` al montar el diálogo "Información" y mostrar cada entrada como HTML. El login SHALL ofrecer accesos a Descargar, Contactos e Información: Descargar SHALL consultar `GET /apk` al montar el login y mostrar versión, "Apicación móvil de DAR" y un botón "Descargar para Android" con el enlace; Contactos SHALL mostrar Oney Rodríguez Crespo, `+5352181307` y `oney.rodriguez@etecsa.cu`.

#### Scenario: Consultar información
- **WHEN** se abre el diálogo "Información"
- **THEN** se muestran las entradas HTML obtenidas de `GET /info`

#### Scenario: Descargar aplicación móvil
- **WHEN** el login carga y `GET /apk` devuelve `{ version, link }`
- **THEN** el diálogo Descargar muestra la versión y el botón "Descargar para Android" apuntando a `link`

#### Scenario: Ver contactos
- **WHEN** el usuario abre Contactos desde el login
- **THEN** se muestran el nombre, teléfono y correo del contacto configurado

### Requirement: Presentación inicial y estado de carga global
En una carga de navegación inicial la aplicación SHALL mostrar la pantalla de presentación con el texto "DAR" durante 2 segundos antes del contenido. Mientras exista al menos una petición HTTP en curso o una navegación resolviéndose, SHALL mostrarse una barra de progreso superior no bloqueante; la barra aparecerá de forma automática a partir de la actividad de la red y del router, sin que los componentes sumen o resten manualmente un contador global y sin bloquear la interacción del usuario.

#### Scenario: Carga inicial por navegación
- **WHEN** la aplicación se abre con una navegación nueva
- **THEN** aparece la presentación "DAR" durante 2 segundos y luego la vista solicitada

#### Scenario: Recarga o navegación atrás
- **WHEN** la aplicación se carga por recarga o historial del navegador
- **THEN** la presentación inicial no se muestra

#### Scenario: Operación en curso
- **WHEN** hay una petición HTTP o una navegación en curso
- **THEN** se muestra la barra de progreso superior, la interacción del usuario permanece habilitada y la barra se oculta al finalizar la actividad

### Requirement: Notificaciones y manejo común de errores HTTP
Todas las peticiones SHALL usar la URL base `VITE_API_URL`, credenciales (`withCredentials`), tiempo límite de 120 segundos, cabecera `X-Requested-With: XMLHttpRequest` y parámetros serializados sin corchetes. Las peticiones en curso SHALL contabilizarse globalmente y cada respuesta exitosa SHALL actualizar la última hora de acceso al servidor. Los errores HTTP o de red SHALL rechazar la promesa con un error tipado y notificarse mediante toasts globales localizados, salvo la validación 422 (inline) y el intento fallido de login (inline). Un 401 fuera del login SHALL notificar sesión expirada y redirigir a `auth-login` conservando `next`.

#### Scenario: Error HTTP en cualquier petición
- **WHEN** una petición distinta de login devuelve 403, 404, 5xx o falla la conexión
- **THEN** la promesa se rechaza con un error tipado y se muestra un toast global con el mensaje localizado correspondiente

#### Scenario: Errores repetidos
- **WHEN** varias peticiones fallan con el mismo tipo y mensaje mientras el toast de esa severidad sigue visible
- **THEN** no se apilan notificaciones duplicadas para el mismo error

#### Scenario: Validación rechazada
- **WHEN** una petición devuelve HTTP 422 con `{ errors }`
- **THEN** no se muestra toast global y la promesa se rechaza exponiendo los errores por campo para el formulario

#### Scenario: Sesión expirada
- **WHEN** una petición distinta de `POST /auth/login` devuelve HTTP 401
- **THEN** se rechaza la promesa, se notifica la sesión expirada y se redirige a `auth-login` con `next` igual a la ruta actual

#### Scenario: Intento fallido de login
- **WHEN** `POST /auth/login` devuelve HTTP 401
- **THEN** no se muestra toast global ni se redirige, y el formulario muestra "Credenciales no válidas."

#### Scenario: Respuesta exitosa
- **WHEN** una petición responde 2xx
- **THEN** se actualiza la marca de último acceso al servidor usada por el temporizador de inactividad y se descuenta del contador global de peticiones activas

#### Scenario: Cierre de notificación
- **WHEN** un toast se oculta por tiempo o acción del usuario
- **THEN** se cierra y libera su instancia sin permanecer visible

### Requirement: Contrato HTTP y endpoints auxiliares del backend
El backend web2py SHALL exigir HTTPS, responder CORS reflejando el `Origin` recibido con `Access-Control-Allow-Credentials: true`, y permitir GET, POST, PUT, DELETE y OPTIONS. Los endpoints consumidos por el frontend SHALL devolver JSON consistente: las listas como `{ data, meta }` con filas como objetos con nombre; los errores como `{ message }` con estado HTTP 401 sin sesión, 403 sin permiso, 404 no encontrado o 405 regla de integridad; y las validaciones como HTTP 422 con `{ errors }`. `controllers/api.py` SHALL permanecer sin cambios para Malagón. `GET /apk` SHALL devolver `{ link, version, descargado }` y `GET /info` SHALL devolver `{ data, meta: { total } }` con filas como objetos que incluyen `html`.

#### Scenario: Petición AJAX sin autorización
- **WHEN** una petición con `X-Requested-With: XMLHttpRequest` alcanza un endpoint que exige sesión sin tenerla
- **THEN** el backend responde HTTP 401 con JSON `{ message }` y el frontend muestra una notificación de error o redirige según corresponda

#### Scenario: Validación rechazada por el backend
- **WHEN** una petición de alta o edición contiene datos inválidos
- **THEN** el backend responde HTTP 422 con JSON `{ errors: { campo: [mensajes] } }`

#### Scenario: Contrato de listados
- **WHEN** un endpoint de listado modernizado devuelve filas
- **THEN** la respuesta es `{ data: [objetos con nombre], meta: { total } }` más los campos de paginación cuando se solicita página y límite

#### Scenario: Origen cruzado
- **WHEN** el navegador envía una petición desde el origen configurado del cliente
- **THEN** la respuesta incluye ese origen en `Access-Control-Allow-Origin` y permite credenciales
