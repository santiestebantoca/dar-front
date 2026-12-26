# buzon/home Specification

## Purpose

Describe la entrada y pantalla principal del módulo de buzón del destinatario: carga de claves de cierre, cabecera y navegación entre reportes RA y TP, contadores de pendientes, diálogo de asignaciones y búsqueda de claves con historial.

## Requirements

### Requirement: Carga inicial del módulo de buzón
Al entrar a `/buzon`, la aplicación SHALL consultar `GET /buzon/claves` e interpretar cada fila de `data` como un objeto con nombre `{ id, clave, tipo_clave, descripcion }`. La vista hija del módulo (inicio o reportes) SHALL NOT renderizarse hasta que la carga de claves se complete con éxito. La cabecera SHALL mostrar el título "Buzón" y un breadcrumb que en el inicio muestra "Bienvenido" y en las vistas de reportes permite alternar entre "RA Reportes" y "TP Reportes" mediante un menú desplegable, además de un enlace de inicio al buzón.

#### Scenario: Carga exitosa de claves
- **WHEN** el destinatario autenticado entra a `/buzon`
- **THEN** se consulta `GET /buzon/claves`, se guardan las claves como objetos con nombre y se renderiza la vista hija solicitada

#### Scenario: Fallo de carga de claves
- **WHEN** `GET /buzon/claves` falla
- **THEN** la vista hija no se renderiza y se muestra la notificación global de error

#### Scenario: Cambiar entre RA y TP desde el breadcrumb
- **WHEN** el destinatario está en `/buzon/ra/reportes` o `/buzon/tp/reportes`
- **THEN** el breadcrumb muestra un enlace para cambiar al otro tipo de reportes

### Requirement: Pantalla de inicio del buzón
La ruta de inicio (`/buzon`) SHALL consultar `GET /buzon/pending` y mostrar Clave, Teléfono, un menú de engranaje con la opción "Asignaciones" que abre el diálogo de asignaciones, y un árbol de acciones con "Red de Abonado" → "Reportes Pendientes" (contador `ra`) y "Telefonía Pública" → "Reportes Pendientes" (contador `tp`). El estado de expansión del árbol SHALL persistirse en `localStorage` bajo `dar_views_buzon_actions_tree`.

#### Scenario: Ver inicio con pendientes
- **WHEN** el destinatario entra a `/buzon` y `GET /buzon/pending` devuelve `{ ra, tp }`
- **THEN** se muestran su clave, su teléfono y el árbol con los contadores de pendientes RA y TP

#### Scenario: Navegar a reportes pendientes
- **WHEN** el destinatario pulsa "Reportes Pendientes" dentro de "Red de Abonado"
- **THEN** navega a `/buzon/ra/reportes`

#### Scenario: Persistencia de expansión
- **WHEN** el destinatario expande o colapsa una rama del árbol
- **THEN** el estado se guarda en `localStorage` y se restaura al volver al inicio

### Requirement: Diálogo de asignaciones del destinatario
Al abrir por primera vez el diálogo "Asignaciones" desde el inicio, la aplicación SHALL consultar `GET /buzon/asignaciones` una sola vez y esperar a que la carga termine mostrando un indicador de carga. La respuesta SHALL contener listas `ra` y `tp`; el diálogo SHALL mostrar pestañas para RA y TP con el contador de elementos de cada una y tarjetas con territorio, área y central o zona. Una pestaña sin elementos SHALL quedar vacía con contador `0`.

#### Scenario: Abrir asignaciones
- **WHEN** el destinatario abre el diálogo Asignaciones por primera vez
- **THEN** se consulta `GET /buzon/asignaciones` y se muestran las pestañas RA y TP con sus contadores y tarjetas

#### Scenario: Asignación RA en tarjeta
- **WHEN** el destinatario pulsa una tarjeta de la pestaña RA
- **THEN** la tarjeta se expande mostrando territorio, área y central o zona; un clic fuera la colapsa

#### Scenario: Pestaña sin asignaciones
- **WHEN** la respuesta trae una lista vacía para una pestaña
- **THEN** la pestaña se muestra sin tarjetas y con contador 0

### Requirement: Búsqueda y selección de claves de cierre
El selector de claves de cierre RA SHALL buscar por texto sin distinguir mayúsculas y seleccionar una clave para el reporte. Las claves usadas SHALL guardarse en `localStorage` bajo `dar_stores_buzon_cierre_claves`. Con búsqueda SHALL listar primero hasta 8 claves del historial que coincidan y luego el resto; sin búsqueda SHALL mostrar solo el historial. Cada clave del historial SHALL resaltarse y poder eliminarse con un botón.

#### Scenario: Buscar clave
- **WHEN** el usuario escribe un texto en el buscador de claves
- **THEN** la lista muestra las claves cuyo texto contiene la búsqueda, priorizando las del historial hasta un máximo de 8

#### Scenario: Seleccionar clave
- **WHEN** el usuario pulsa una clave de la lista
- **THEN** se asigna como valor del campo, se agrega su id al historial y se vuelve a la vista principal del cierre

#### Scenario: Eliminar clave del historial
- **WHEN** el usuario pulsa el botón X de una clave del historial
- **THEN** esa clave se elimina del historial persistido sin seleccionarla

#### Scenario: Sin texto de búsqueda
- **WHEN** el campo de búsqueda está vacío
- **THEN** la lista muestra solo las claves del historial guardado

### Requirement: Solicitud de sincronización de historial de claves
Al montar el selector de claves SHALL limpiarse el texto de búsqueda anterior. La clave seleccionada SHALL poder limpiarse al escribir en el campo de búsqueda, y si el campo pierde el foco sin valor SHALL marcarse visualmente como advertencia.

#### Scenario: Limpiar búsqueda al montar
- **WHEN** el selector de claves se abre por segunda vez
- **THEN** el texto de búsqueda comienza vacío

#### Scenario: Campo vacío al perder foco
- **WHEN** el campo de búsqueda pierde el foco sin tener valor seleccionado
- **THEN** el campo muestra el estilo de advertencia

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
