# admin/catalogs Specification

## Purpose

Define los catálogos compartidos que el módulo de administración carga por sesión y el comportamiento común de selección de territorios y áreas usado por filtros y formularios.

## Requirements

### Requirement: Carga de catálogos de administración
Al montar el módulo `/admin` la aplicación SHALL solicitar en paralelo `GET /admin/authgroup`, `GET /admin/smsgrupos`, `GET /admin/grupos`, `GET /admin/areas_administradas` y `GET /admin/territorios_administrados`. Los grupos de intervención SHALL almacenarse con el nombre compuesto `nombre + ' - ' + descripcion`. Un fallo en cualquiera de las cargas SHALL dejar el catálogo correspondiente sin datos y mostrar la notificación global de error.

#### Scenario: Entrada a administración
- **WHEN** el usuario autenticado entra a cualquier ruta bajo `/admin`
- **THEN** se lanzan las cinco consultas de catálogos y se muestra el indicador global de carga hasta que finalizan

#### Scenario: Transformación de grupos de intervención
- **WHEN** `GET /admin/grupos` devuelve `{ id, nombre, descripcion }`
- **THEN** el catálogo expone `nombre` como `"<nombre> - <descripcion>"` manteniendo `descripcion` e `id`

#### Scenario: Fallo de un catálogo
- **WHEN** alguna de las consultas de catálogos falla
- **THEN** el catálogo afectado queda vacío y la vista de administración sigue renderizando

### Requirement: Filtrado de áreas por territorio
Los catálogos de áreas SHALL conservar cada área con su `territorio_id`. Al seleccionar un territorio en un filtro o formulario, la lista de áreas SHALL limitarse a las áreas cuyo `territorio_id` coincida con el territorio seleccionado y limpiarse el área seleccionada. Al quitar el territorio, la lista SHALL volver a mostrar todas las áreas administradas.

#### Scenario: Seleccionar territorio con áreas asociadas
- **WHEN** el usuario elige un territorio en un selector de filtro o formulario
- **THEN** el selector de área muestra solo las áreas de ese territorio y su valor seleccionado se limpia

#### Scenario: Sin territorio seleccionado
- **WHEN** el usuario no ha seleccionado territorio o lo limpia
- **THEN** el selector de área muestra todas las áreas administradas disponibles

### Requirement: Selección con opción única
En los selectores que permiten una opción "Todas"/"Todos" y reciben exactamente una opción de territorio o área, la aplicación SHALL seleccionar automáticamente esa única opción y deshabilitar el selector correspondiente.

#### Scenario: Único territorio administrado
- **WHEN** el catálogo de territorios administrados contiene exactamente un elemento
- **THEN** el selector de territorio se autoselecciona con ese elemento y queda deshabilitado

#### Scenario: Única área administrada
- **WHEN** la lista de áreas disponibles para el selector contiene exactamente un elemento
- **THEN** el selector de área se autoselecciona con ese elemento y queda deshabilitado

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
