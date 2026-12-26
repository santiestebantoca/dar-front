# buzon/ra-reportes Specification

## Purpose

Describe el listado de reportes de Red de Abonado (RA) del destinatario: carga y presentación de reportes, expansión de datos, filtrado, ordenamiento, actualización manual y flujo de cierre con clave de cierre.

## Requirements

### Requirement: Listado de reportes RA
La ruta `/buzon/ra/reportes` SHALL consultar `GET /buzon_ra/reportes` al montar y consumir los objetos con nombre de `data` con los campos `folio`, `telefono`, `nombre`, `direccion`, `cl`, `cableP`, `parP`, `terminalP`, `direcciontP`, `cableS`, `parS`, `terminalS`, `direcciontS`, `inicio`, `fin`, `problema`, `prueba`, `grupo`, `demorat`, `observacion` y `telfloca`. El backend filtra por `atelefono` (por defecto el de sesión), devuelve `{ data, meta }` con `meta.total` y no excluye `buzon_deshabilitado`. Los folios cerrados en la sesión se excluyen; si la lista filtrada queda vacía se muestra "No se encontraron reportes".

#### Scenario: Carga con reportes pendientes
- **WHEN** el destinatario entra a `/buzon/ra/reportes` y el servidor devuelve filas
- **THEN** se muestran las tarjetas de reportes con folio, servicio, cliente, dirección, problema, prueba y grupo visibles

#### Scenario: Sin reportes
- **WHEN** la carga termina y no hay reportes que mostrar
- **THEN** se muestra centrado el texto "No se encontraron reportes"

#### Scenario: Reporte cerrado en la sesión
- **WHEN** el destinatario cierra un reporte con éxito durante la sesión
- **THEN** el reporte se elimina de la lista y no reaparece al actualizar mientras dure la sesión

### Requirement: Tarjeta de reporte RA
Cada tarjeta SHALL mostrar siempre FOLIO, Servicio, Cliente, Dir, Problema, Prueba y Grupo. Al expandirse SHALL mostrar CL, Red P si hay `cableP`, Red S si hay `cableS`, Rango T, Demora Total, Observación si existe y Localización si existe. La tarjeta SHALL ofrecer la acción "CERRAR" que solicita cerrar el reporte. En escritorio SHALL tener botón "VER MÁS"/"VER MENOS"; en móvil el clic en la tarjeta alterna la expansión.

#### Scenario: Expandir reporte en escritorio
- **WHEN** el usuario pulsa "VER MÁS" en una tarjeta
- **THEN** se muestran los campos extendidos y el botón cambia a "VER MENOS"

#### Scenario: Expandir reporte en móvil
- **WHEN** el usuario toca una tarjeta en vista móvil
- **THEN** la tarjeta alterna entre estado colapsado y expandido

#### Scenario: Iniciar cierre
- **WHEN** el usuario pulsa "CERRAR" en una tarjeta
- **THEN** se abre la ruta hija `/buzon/ra/reportes/:folio/cierre` mostrando el diálogo de cierre sobre el listado

### Requirement: Filtros de reportes RA
El listado SHALL ofrecer "Filtrar" con selectores de Servicio, Problema y Grupo, con opciones distintas y ordenadas calculadas excluyendo el propio filtro. "APLICAR" SHALL aplicar y cerrar; "QUITAR" SHALL restablecer y cerrar. Los filtros SHALL comparar por subcadena sin distinguir mayúsculas en textos y por igualdad en números o booleanos. Filtrar y Ordenar SHALL deshabilitarse si la lista mostrada está vacía.

#### Scenario: Aplicar filtro por grupo
- **WHEN** el usuario selecciona un grupo en el diálogo Filtrar y pulsa "APLICAR"
- **THEN** la lista muestra solo los reportes cuyo grupo contiene el valor seleccionado y el botón Filtrar queda marcado como activo

#### Scenario: Quitar filtros
- **WHEN** el usuario abre Filtrar y pulsa "QUITAR"
- **THEN** los filtros se restablecen a sin valor y la lista vuelve a mostrar todos los reportes

#### Scenario: Lista vacía por filtro
- **WHEN** un filtro deja la lista sin resultados
- **THEN** los botones Filtrar y Ordenar quedan deshabilitados y se muestra "No se encontraron reportes"

### Requirement: Ordenamiento de reportes RA
El diálogo "Ordenar" SHALL permitir elegir como campo Demora Total o Problema y como dirección Asc o Desc. "APLICAR" SHALL ordenar la lista según la selección y cerrar el diálogo; "QUITAR" SHALL restablecer el orden predeterminado (sin campo) y cerrar. Sin campo seleccionado la lista conserva el orden original.

#### Scenario: Ordenar por demora descendente
- **WHEN** el usuario selecciona Demora Total y Desc y pulsa "APLICAR"
- **THEN** la lista queda ordenada por `demorat` de mayor a menor y el botón Ordenar queda marcado como activo

#### Scenario: Quitar ordenamiento
- **WHEN** el usuario pulsa "QUITAR" en el diálogo Ordenar
- **THEN** se elimina el ordenamiento aplicado y la lista vuelve al orden original

### Requirement: Actualización manual y obsolescencia
El listado SHALL ofrecer la acción "Actualizar" que vuelve a consultar `GET /buzon_ra/reportes` conservando los filtros y el orden aplicados. La acción SHALL marcarse como obsoleta cuando han pasado más de 60 segundos desde la última actualización exitosa, evaluado cada 10 segundos, y la marca SHALL limpiarse al actualizar.

#### Scenario: Actualizar reportes
- **WHEN** el usuario pulsa "Actualizar"
- **THEN** se muestra el indicador global de carga, se consulta nuevamente el endpoint y la marca de obsolescencia se limpia

#### Scenario: Datos obsoletos
- **WHEN** pasan más de 60 segundos desde la última actualización exitosa
- **THEN** el botón "Actualizar" se muestra con estilo de advertencia

### Requirement: Cierre de reporte RA con clave
El diálogo de cierre SHALL mostrar la clave de cierre seleccionada y un botón "CERRAR" deshabilitado sin clave, durante el envío o si el reporte ya está cerrado. Al pulsar SHALL enviar `POST /buzon_ra/cierre/` con `{ folio, clave_cierre }`. Si `accepted` es verdadero SHALL mostrar `message` como éxito, cerrar y quitar el reporte; si es falso SHALL mostrar `message` como error manteniendo el diálogo. Sin respuesta SHALL mostrar "La conexión con el servidor falló.".

#### Scenario: Cierre aceptado
- **WHEN** el usuario selecciona una clave y pulsa "CERRAR" y el servidor responde `{ accepted: true, message }`
- **THEN** se muestra el mensaje de éxito, se cierra el diálogo, se quita el reporte de la lista y se vuelve a `/buzon/ra/reportes`

#### Scenario: Cierre rechazado
- **WHEN** el servidor responde `{ accepted: false, message }`
- **THEN** se muestra el mensaje en notificación de error, el diálogo permanece abierto y el usuario puede reintentar

#### Scenario: Fallo de conexión al cerrar
- **WHEN** la petición de cierre falla por red o HTTP
- **THEN** se muestra una notificación de error con "La conexión con el servidor falló."

#### Scenario: Cerrar diálogo sin completar
- **WHEN** el usuario cierra el diálogo de cierre sin que el reporte haya sido aceptado
- **THEN** el reporte permanece en la lista y se navega de vuelta al listado

### Requirement: Contrato del cierre RA en el backend
`POST /buzon_ra/cierre/` SHALL exigir sesión autenticada (no necesariamente de destinatario), reemplazar `clave_reparador` y `caller` con los datos de la sesión y reenviar `folio` y `clave_cierre` a la API externa. El backend SHALL aceptar solo `CIERRE TOTAL` o `CIERRE PARCIAL`; respuestas de menos de 40 caracteres se devuelven como `message`, las de 40 o más como "Error no especificado" y los fallos como "Error de conexión con la API" con `accepted: false`.

#### Scenario: Cierre total aceptado
- **WHEN** la API externa responde `CIERRE TOTAL` o `CIERRE PARCIAL`
- **THEN** el backend devuelve `{ accepted: true, message: '<respuesta>' }`

#### Scenario: Clave o folio rechazados por la API
- **WHEN** la API externa responde un texto corto distinto de los aceptados, como `Clave Cierre, No Existe`
- **THEN** el backend devuelve `{ accepted: false, message: '<texto>' }`

#### Scenario: Respuesta larga o API caída
- **WHEN** la API externa responde 40 o más caracteres o lanza un error de conexión
- **THEN** el backend devuelve `accepted: false` con "Error no especificado" o "Error de conexión con la API"
