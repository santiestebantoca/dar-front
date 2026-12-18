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
En una carga de navegación inicial la aplicación SHALL mostrar la pantalla de presentación con el texto "DAR" durante 2 segundos antes del contenido. Mientras exista al menos una operación cargando, SHALL mostrarse una barra de progreso superior y un backdrop que bloquea la interacción. Los componentes incrementan y decrementan manualmente el contador global de carga.

#### Scenario: Carga inicial por navegación
- **WHEN** la aplicación se abre con una navegación nueva
- **THEN** aparece la presentación "DAR" durante 2 segundos y luego la vista solicitada

#### Scenario: Recarga o navegación atrás
- **WHEN** la aplicación se carga por recarga o historial del navegador
- **THEN** la presentación inicial no se muestra

#### Scenario: Operación en curso
- **WHEN** un componente incrementa el contador global de carga
- **THEN** se muestra la barra de progreso y se bloquea visualmente la interacción hasta que el contador vuelva a cero

### Requirement: Notificaciones y manejo común de errores HTTP
Todas las peticiones SHALL usar la URL base `VITE_API_URL`, credenciales (`withCredentials`), tiempo límite de 60 segundos y cabecera `X-Requested-With: XMLHttpRequest`. Ante una respuesta exitosa SHALL registrarse la última hora de acceso al servidor. Ante un error HTTP o de red SHALL mostrarse una notificación con `error.message` y rechazar la promesa. Las notificaciones se muestran apiladas abajo a la izquierda y se cierran automáticamente.

#### Scenario: Error HTTP en cualquier petición
- **WHEN** una petición devuelve un estado fuera del rango 2xx
- **THEN** se añade una notificación con el mensaje de error de axios y la promesa continúa rechazada

#### Scenario: Respuesta exitosa
- **WHEN** una petición responde 2xx
- **THEN** se actualiza la marca de último acceso al servidor usada por el temporizador de inactividad

#### Scenario: Cierre de notificación
- **WHEN** una notificación se oculta por tiempo o acción del usuario
- **THEN** se elimina de la cola de notificaciones activas

### Requirement: Contrato HTTP y endpoints auxiliares del backend
El backend web2py SHALL exigir HTTPS, responder CORS reflejando el `Origin` recibido con `Access-Control-Allow-Credentials: true`, y permitir GET, POST, PUT, DELETE y OPTIONS. Ante una petición AJAX no autorizada SHALL responder HTTP 403 con `Not authorized`. `GET /apk` SHALL devolver `{ link, version, descargado }` y `GET /info` una lista de filas con `html`.

#### Scenario: Petición AJAX sin autorización
- **WHEN** una petición con `X-Requested-With: XMLHttpRequest` alcanza un endpoint que exige sesión sin tenerla
- **THEN** el backend responde 403 con `Not authorized` y el interceptor muestra una notificación de error

#### Scenario: Origen cruzado
- **WHEN** el navegador envía una petición desde el origen configurado del cliente
- **THEN** la respuesta incluye ese origen en `Access-Control-Allow-Origin` y permite credenciales
