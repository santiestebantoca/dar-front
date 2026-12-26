# Spec Delta

## MODIFIED Requirements

### Requirement: Listado de reportes TP
`/buzon/tp/reportes` SHALL consultar `GET /buzon_tp/reportes` al montar y consumir los objetos con nombre de `data` con los campos `id`, `identificativo`, `numero_telefonico`, `modelo`, `categoria`, `cerradura`, `codigos_de_alarma`, `estados_pendientes`, `tiempo`, `direccion`, `soporte` y `fecha_averia_sigetp`. El backend filtra por `atelefono` (por defecto el de sesión), devuelve `{ data, meta }` con `meta.total` y no excluye `buzon_deshabilitado`. El estado local de la vista excluye reportes cerrados en sesión, pero ningún flujo TP lo invoca; si queda vacía se muestra "No se encontraron reportes".

#### Scenario: Carga con reportes TP
- **WHEN** el destinatario entra a `/buzon/tp/reportes` y el servidor devuelve filas
- **THEN** se muestran las tarjetas con número telefónico, alarma, estado y dirección visibles

#### Scenario: Sin reportes TP
- **WHEN** la carga termina y no hay reportes que mostrar
- **THEN** se muestra centrado "No se encontraron reportes"
