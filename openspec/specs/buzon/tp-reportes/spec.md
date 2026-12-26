# buzon/tp-reportes Specification

## Purpose

Describe el listado y operación de reportes de Telefonía Pública (TP) del destinatario: tarjetas, filtros, ordenamiento, actualización y el diálogo de operaciones con pestañas de pendiente, cierre y mantenimiento.

## Requirements

### Requirement: Listado de reportes TP
`/buzon/tp/reportes` SHALL consultar `GET /buzon_tp/reportes` al montar y consumir los objetos con nombre de `data` con los campos `id`, `identificativo`, `numero_telefonico`, `modelo`, `categoria`, `cerradura`, `codigos_de_alarma`, `estados_pendientes`, `tiempo`, `direccion`, `soporte` y `fecha_averia_sigetp`. El backend filtra por `atelefono` (por defecto el de sesión), devuelve `{ data, meta }` con `meta.total` y no excluye `buzon_deshabilitado`. El estado local de la vista excluye reportes cerrados en sesión, pero ningún flujo TP lo invoca; si queda vacía se muestra "No se encontraron reportes".

#### Scenario: Carga con reportes TP
- **WHEN** el destinatario entra a `/buzon/tp/reportes` y el servidor devuelve filas
- **THEN** se muestran las tarjetas con número telefónico, alarma, estado y dirección visibles

#### Scenario: Sin reportes TP
- **WHEN** la carga termina y no hay reportes que mostrar
- **THEN** se muestra centrado "No se encontraron reportes"

### Requirement: Tarjeta de reporte TP
Cada tarjeta SHALL mostrar siempre Número telefónico, Alarma, Estado y Dir. Al expandirse SHALL mostrar "Identifictivo" (errata visible de Identificativo), Modelo, Cerradura si existe, Categoría, Soporte, Fecha y Tiempo. La tarjeta SHALL ofrecer la acción "OPERACIONES" que navega a `/buzon/tp/reportes/:id`. En escritorio SHALL ofrecer "VER MÁS"/"VER MENOS"; en móvil el clic en la tarjeta alterna la expansión.

#### Scenario: Expandir tarjeta TP
- **WHEN** el usuario pulsa "VER MÁS" en escritorio o toca la tarjeta en móvil
- **THEN** se muestran los campos extendidos del reporte

#### Scenario: Abrir operaciones
- **WHEN** el usuario pulsa "OPERACIONES" en una tarjeta
- **THEN** se abre el diálogo de operaciones del reporte con su id

### Requirement: Filtros y ordenamiento de reportes TP
El listado SHALL ofrecer "Filtrar" con selectores de Modelo, Alarma, Categoría y Estado, con opciones calculadas excluyendo el propio filtro. "APLICAR" SHALL aplicar y cerrar; "QUITAR" SHALL restablecer y cerrar. "Ordenar" SHALL permitir Zona, Modelo, Alarma, Categoría o Tiempo con Asc/Desc. Filtrar y Ordenar SHALL deshabilitarse si la lista mostrada está vacía.

#### Scenario: Filtrar por modelo
- **WHEN** el usuario selecciona un modelo y pulsa "APLICAR"
- **THEN** la lista muestra solo los reportes cuyo modelo contiene el valor seleccionado y el botón Filtrar queda activo

#### Scenario: Ordenar por tiempo
- **WHEN** el usuario selecciona Tiempo de avería y dirección Desc y pulsa "APLICAR"
- **THEN** la lista se ordena por `tiempo` descendente y el botón Ordenar queda activo

#### Scenario: Quitar filtros u orden
- **WHEN** el usuario pulsa "QUITAR" en uno de los diálogos
- **THEN** el criterio correspondiente se restablece y la lista se recalcula

### Requirement: Actualización manual de reportes TP
El listado SHALL ofrecer la acción "Actualizar" que vuelve a consultar `GET /buzon_tp/reportes` conservando filtros y orden. La acción SHALL marcarse como obsoleta cuando pasan más de 60 segundos desde la última actualización exitosa, evaluado cada 10 segundos, y la marca SHALL limpiarse al actualizar.

#### Scenario: Actualizar listado TP
- **WHEN** el usuario pulsa "Actualizar"
- **THEN** se muestra el indicador global de carga, se consulta el endpoint y se limpia la marca de obsolescencia

#### Scenario: Listado TP obsoleto
- **WHEN** han pasado más de 60 segundos desde la última actualización
- **THEN** el botón "Actualizar" se muestra con estilo de advertencia

### Requirement: Apertura de operaciones del reporte TP
Al entrar a `/buzon/tp/reportes/:id` SHALL consultar `GET /buzon_tp/reporte/:id` y `GET /buzon_tp/options/:id` y abrir "Operaciones" si los datos cargados tienen `id`; si no, mostrar "Avería no existe", refrescar el listado y volver. Los datos previos no se limpian. Pestañas: Pendiente si `borrado_de_alarma` es falso; Cierre si es verdadero o algún segmento de `codigos_de_alarma` separado por `-` es numérico (vacío incluido, así que códigos vacíos activan Cierre); y Mantenimiento siempre.

#### Scenario: Reporte con borrado de alarma
- **WHEN** el reporte cargado tiene `borrado_de_alarma` verdadero
- **THEN** el diálogo abre inicialmente en la pestaña Cierre y muestra las pestañas Cierre y Mantenimiento

#### Scenario: Reporte pendiente con códigos numéricos
- **WHEN** el reporte no tiene borrado de alarma y sus códigos incluyen un segmento numérico
- **THEN** se muestran las pestañas Pendiente, Cierre y Mantenimiento

#### Scenario: Reporte inexistente
- **WHEN** la consulta del reporte devuelve un objeto sin `id`
- **THEN** se muestra "Avería no existe", se refresca el listado y se navega de vuelta a `/buzon/tp/reportes`

### Requirement: Formulario de operaciones TP
Pendiente SHALL mostrar Borrado de alarma, Código y selectores de estados y piezas pendientes. Cierre SHALL mostrar "Cierre" y piezas de cierre. Mantenimiento SHALL mostrar selectores de mantenimiento y piezas. Selector SHALL buscar, agregar y quitar opciones y mostrar "NADA SELECCIONADO" si está vacío. Enviar SHALL hacer `PUT /buzon_tp/reporte/:id` con `{ estados, piezas_pendientes, cierre, mantenimiento, piezas_cierre, piezas_mtto }` (`cierre` `'1'` o `''`), refrescar y volver al listado.

#### Scenario: Agregar estado pendiente en escritorio
- **WHEN** el usuario hace doble clic en una opción disponible del selector de estados
- **THEN** la opción se agrega a la selección y deja de aparecer en la lista disponible

#### Scenario: Quitar selección
- **WHEN** el usuario pulsa el botón X o hace doble clic sobre un elemento seleccionado
- **THEN** el elemento se quita de la selección y vuelve a la lista de opciones disponibles

#### Scenario: Enviar operaciones
- **WHEN** el usuario pulsa "Enviar" en el diálogo de operaciones
- **THEN** se envía `PUT /buzon_tp/reporte/:id` con el formulario, se refresca el reporte y el listado y se navega de vuelta al listado

### Requirement: Estado de selección de mantenimiento y cierre
El selector de mantenimiento SHALL usar la opción vacía `'---------'` como valor por defecto y normalizar valores falsy a cadena vacía. El interruptor de cierre SHALL emitir `'1'` cuando está activo y `''` cuando está inactivo, y comenzar apagado al abrir el diálogo.

#### Scenario: Cierre desactivado por defecto
- **WHEN** se abre el diálogo de operaciones de un reporte
- **THEN** el interruptor de cierre comienza apagado y el formulario envía `cierre: ''` si el usuario no lo activa

#### Scenario: Activar cierre
- **WHEN** el usuario activa el interruptor "Cierre"
- **THEN** el valor del formulario para `cierre` pasa a ser `'1'`

### Requirement: Contrato del backend para operaciones TP
`GET /buzon_tp/reporte/:id` y `GET /buzon_tp/options/:id` SHALL requerir sesión y reenviar GET/OPTIONS a `api_tp.operaciones/{id}/` con SSL sin verificar; el primero devuelve `{}` ante error y el segundo extrae las opciones de `actions.PUT`. `PUT /buzon_tp/reporte/:id` SHALL requerir sesión y reenviar un PUT al mismo recurso sin enviar el cuerpo del formulario, devolviendo la respuesta JSON de la API.

#### Scenario: Opciones del reporte TP
- **WHEN** la API externa responde con `actions.PUT` al consultar las opciones
- **THEN** el backend devuelve los choices de `estados`, `mantenimiento`, `piezas_pendientes`, `piezas_cierre` y `piezas_mtto`

#### Scenario: Error al consultar reporte TP
- **WHEN** falla la consulta a la API externa del reporte
- **THEN** el backend devuelve `{}` y la vista muestra "Avería no existe"

#### Scenario: Envío TP no reenvía el cuerpo
- **WHEN** la vista envía `PUT /buzon_tp/reporte/:id` con los campos del formulario
- **THEN** el backend efectúa el PUT sin ese cuerpo y devuelve la respuesta JSON de la API externa
