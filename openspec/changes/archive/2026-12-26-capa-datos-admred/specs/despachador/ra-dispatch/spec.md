# Spec Delta

## MODIFIED Requirements

### Requirement: Despacho manual de reportes RA
`/despachador/areas/:id/ra/reportes/manual` SHALL consultar `GET /ra/reportes?area_id=` y consumir los reportes como objetos con nombre. SHALL ofrecer actualización obsoleta a los 60 s, filtro "Despachados", búsqueda directa `LIMITADOS` (`categcli`), `NHPLUS` (`tiposerv`) y campos con `demorat` (`==`, `>=`, `<=`), y orden por `folio` (defecto), `planta`, `zona`, `problema` o `grupo`. Tarjetas SHALL mostrar los campos del reporte y ver y silenciar despachos con `PUT /ra/despachado` (`folio`, `iddt`, `telefono`).

#### Scenario: Actualizar reportes manuales RA
- **WHEN** el usuario pulsa "Actualizar" o han pasado más de 60 segundos desde la última actualización
- **THEN** el botón muestra estado obsoleto y al pulsarlo se consulta nuevamente el endpoint y se limpia la marca

#### Scenario: Buscar por demora
- **WHEN** el usuario selecciona el campo `demorat>=` e introduce un número
- **THEN** se filtran los reportes cuyo valor numérico de `demorat` es mayor o igual al número indicado

#### Scenario: Enviar reportes RA a destinatarios
- **WHEN** el usuario selecciona reportes, pulsa "Enviar a", elige destinatarios y confirma
- **THEN** se envía `POST /ra/despachado` por cada combinación reporte a destinatario con `{ folio, iddt, grupo, telefono, nombre }`; si todas responden `'1'` se muestra "Despachos completados.", en caso contrario "Algunos despachos no se completaron."

#### Scenario: Ver y silenciar despachos de reporte RA
- **WHEN** el usuario expande una tarjeta con reportes despachados
- **THEN** se consultan los despachos con `GET /ra/despachado` por `folio`, `iddt` y `grupo` y se permite silenciar con `PUT /ra/despachado` por `folio`, `iddt` y `telefono`

### Requirement: Paginación en servidor de reportes manuales RA
El listado SHALL solicitar `GET /ra/reportes` con `page` y `limit` de 20 registros por página, mostrar controles anterior/siguiente y el texto `inicio-fin de total`, limpiar la selección al cambiar de página y conservar la página actual al actualizar. Búsqueda, orden y filtro "Despachados" SHALL resolverse en servidor sobre todo el conjunto y reiniciar a la página 1.

#### Scenario: Carga paginada inicial
- **WHEN** el usuario abre el despacho manual RA
- **THEN** la petición incluye `page=1`, `limit=20`, `order=folio`, `direction=desc` y no envía `dispatched=0`; "Despachados" está marcado y se muestran los reportes del Área incluidos los despachados, la página 1 con hasta 20 tarjetas, el texto de paginación `1-N de total` y el botón anterior deshabilitado

#### Scenario: Orden inicial por folio descendente
- **WHEN** el usuario abre el despacho manual RA sin haber cambiado el orden
- **THEN** la lista muestra primero los folios más recientes (`folio` descendente) y el menú de orden indica `folio (desc)`

#### Scenario: Avanzar y retroceder de página
- **WHEN** el usuario pulsa siguiente o anterior
- **THEN** la petición usa `page` y `limit` de la página destino, la lista se reemplaza por esa página y los botones se deshabilitan en los extremos

#### Scenario: Cambiar búsqueda, orden o filtro reinicia la página
- **WHEN** el usuario está en una página mayor que 1 y cambia la búsqueda, el orden o el filtro "Despachados"
- **THEN** la nueva petición usa `page=1` y `limit=20` y el resultado corresponde a todo el conjunto del Área con ese criterio

#### Scenario: Contadores del área
- **WHEN** el listado termina de cargar
- **THEN** "Pendientes" y "No despachados" muestran los totales del Área, no los de la página cargada

#### Scenario: Limpiar selección al paginar
- **WHEN** el usuario tiene reportes seleccionados y cambia de página
- **THEN** la selección queda vacía

#### Scenario: Actualizar conserva la página
- **WHEN** el usuario pulsa "Actualizar" estando en la página 2
- **THEN** la petición conserva `page=2` y `limit=20`
