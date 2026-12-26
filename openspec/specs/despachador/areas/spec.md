# despachador/areas Specification

## Purpose

Describe la navegación y configuración de áreas del módulo despachador: árbol de territorios y áreas, filtro por territorio, indicadores de modo automático/manual, detalle de área, conmutador de despacho automático con historial y árbol de acciones del área.

## Requirements

### Requirement: Entrada y carga del módulo despachador
`/despachador` SHALL redirigir a `/despachador/areas` y cargar en paralelo `GET /despachador/areas` y `GET /despachador/grupos` antes de renderizar sus hijas. La cabecera SHALL mostrar "Despachador" y un breadcrumb con Inicio (solo icono en escritorio, texto en móvil), Áreas y el territorio/área actuales; en escritorio el breadcrumb SHALL ofrecer un menú de secciones del área con "RA Asignaciones", "RA Despacho manual", "RA Órdenes de Servicio", "TP Asignaciones" y "TP Despacho manual".

#### Scenario: Entrar al despachador
- **WHEN** un usuario autenticado con `username` navega a `/despachador`
- **THEN** se redirige a `/despachador/areas`, se consultan áreas y grupos y se muestra el árbol de áreas

#### Scenario: Fallo de carga inicial
- **WHEN** falla la consulta de áreas o grupos
- **THEN** se muestra la notificación global de error y la vista hija se renderiza con los datos disponibles

#### Scenario: Navegar entre secciones desde breadcrumb
- **WHEN** el usuario está dentro de un área en escritorio y elige una sección del menú del breadcrumb
- **THEN** navega a la ruta correspondiente de asignaciones, despacho manual u órdenes de servicio

### Requirement: Árbol de áreas por territorio y filtro
La vista `/despachador/areas` SHALL agrupar las áreas por `territorio_id` bajo nodos de territorio y enlazar cada área a su detalle. Cada área SHALL mostrar LED verde "Modo automático" si `automatico` es verdadero o naranja "Modo manual" si es falso. El query `territorio` SHALL filtrar el árbol y los contadores "Auto"/"No auto" SHALL contar las áreas visibles; la expansión SHALL persistirse en `localStorage` bajo `dar_views_despachador_areas_tree`.

#### Scenario: Filtrar árbol por territorio
- **WHEN** se abre `/despachador/areas?territorio=3`
- **THEN** solo se muestran las áreas de ese territorio y los contadores Auto/No auto corresponden a esas áreas

#### Scenario: Ver indicadores de modo
- **WHEN** el árbol muestra áreas automáticas y manuales
- **THEN** las automáticas muestran LED verde "Modo automático" y las manuales LED naranja "Modo manual"

#### Scenario: Expandir o colapsar territorio
- **WHEN** el usuario pulsa un nodo de territorio
- **THEN** se expanden o colapsan sus áreas y el estado se guarda en `localStorage`

#### Scenario: Abrir un área
- **WHEN** el usuario pulsa un nodo de área
- **THEN** navega a `/despachador/areas/:id`

### Requirement: Detalle de área y árbol de acciones
`/despachador/areas/:id` SHALL cargar historial y destinatarios y mostrar el conmutador y un árbol: "Red de Abonado" → Reportes → "Asignaciones para despacho automático" y "Despacho manual", y "Órdenes de Servicio" → "Despacho manual"; "Telefonía Pública" → Averías → los mismos nodos que Reportes. Expansión SHALL persistir en `localStorage` (`dar_views_despachador_area_actions_tree`); la cabecera SHALL mostrar sobre hacia `/despachador/areas/:id/sms` y el nombre del área (oculto en móvil).

#### Scenario: Ver detalle de área
- **WHEN** el usuario abre un área
- **THEN** se muestran el conmutador de despacho automático y el árbol de acciones del área

#### Scenario: Navegar a despacho manual RA
- **WHEN** el usuario pulsa "Despacho manual" dentro de "Red de Abonado" → "Reportes"
- **THEN** navega a la ruta de despacho manual RA del área

#### Scenario: Abrir SMS del área
- **WHEN** el usuario pulsa el icono de sobre en la cabecera del área
- **THEN** navega a `/despachador/areas/:id/sms`

### Requirement: Conmutador de despacho automático
El conmutador de modo automático SHALL mostrar el estado actual del área con etiqueta "Si" o "No" y al cambiar SHALL enviar `PUT /despachador/areas/:id` con `{ automatico: valor }`, luego recargar `GET /despachador/areas` y mostrar el indicador global de carga. Si la actualización falla SHALL mostrarse la notificación global de error y el estado del conmutador SHALL reflejar el valor recargado del servidor.

#### Scenario: Activar modo automático
- **WHEN** el usuario marca el conmutador de un área manual
- **THEN** se envía `PUT` con `automatico: true`, se recargan las áreas y el conmutador muestra "Si"

#### Scenario: Fallo al cambiar modo automático
- **WHEN** el `PUT` falla
- **THEN** se muestra el error global, se recargan las áreas y el conmutador vuelve al valor del servidor

### Requirement: Historial de despacho automático
La vista de área SHALL ofrecer un botón con tooltip "Historial de cambios" que abre un diálogo titulado "Despacho automático". El diálogo SHALL mostrar la cabecera fija "Últimas operaciones." (también mientras carga o está vacío), "Cargando..." mientras la carga esté en curso, "No hay operaciones registradas." si terminó sin elementos, o una lista con cada registro indicando `Auto: <valor>` y `[fecha] username`.

#### Scenario: Abrir historial con registros
- **WHEN** el usuario abre el historial y existen operaciones registradas
- **THEN** se listan los registros con su valor de modo automático, fecha recortada y username

#### Scenario: Historial vacío
- **WHEN** la consulta del historial termina sin registros
- **THEN** el diálogo muestra "No hay operaciones registradas."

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
