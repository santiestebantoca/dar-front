# Spec Delta

## MODIFIED Requirements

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
