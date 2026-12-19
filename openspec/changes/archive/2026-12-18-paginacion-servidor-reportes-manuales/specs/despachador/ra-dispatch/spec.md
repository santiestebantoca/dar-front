# Spec Delta

## ADDED Requirements

### Requirement: Paginación en servidor de reportes manuales RA
El listado SHALL solicitar `GET /ra/reportes` con `limit=min,max` de 20 registros por página, mostrar controles anterior/siguiente y el texto `inicio-fin de total`, limpiar la selección al cambiar de página y conservar la página actual al actualizar. Búsqueda, orden y filtro "Despachados" SHALL resolverse en servidor sobre todo el conjunto y reiniciar a la página 1.

#### Scenario: Carga paginada inicial
- **WHEN** el usuario abre el despacho manual RA
- **THEN** la petición incluye `limit=0,20`, `order=folio`, `direction=desc` y no envía `dispatched=0`; "Despachados" está marcado y se muestran los reportes del área incluidos los despachados, la página 1 con hasta 20 tarjetas, el texto de paginación `1-N de total` y el botón anterior deshabilitado

#### Scenario: Orden inicial por folio descendente
- **WHEN** el usuario abre el despacho manual RA sin haber cambiado el orden
- **THEN** la lista muestra primero los folios más recientes (`folio` descendente) y el menú de orden indica `folio (desc)`

#### Scenario: Avanzar y retroceder de página
- **WHEN** el usuario pulsa siguiente o anterior
- **THEN** la petición usa el `limit` de la página destino, la lista se reemplaza por esa página y los botones se deshabilitan en los extremos

#### Scenario: Cambiar búsqueda, orden o filtro reinicia la página
- **WHEN** el usuario está en una página mayor que 1 y cambia la búsqueda, el orden o el filtro "Despachados"
- **THEN** la nueva petición usa `limit=0,20` y el resultado corresponde a todo el conjunto del área con ese criterio

#### Scenario: Contadores del área
- **WHEN** el listado termina de cargar
- **THEN** "Pendientes" y "No despachados" muestran los totales del área, no los de la página cargada

#### Scenario: Limpiar selección al paginar
- **WHEN** el usuario tiene reportes seleccionados y cambia de página
- **THEN** la selección queda vacía

#### Scenario: Actualizar conserva la página
- **WHEN** el usuario pulsa "Actualizar" estando en la página 2
- **THEN** la petición conserva el `limit` de la página 2

### Requirement: Filtro de despachados en servidor RA
Por defecto "Despachados" SHALL estar marcado y el listado SHALL incluir también los reportes despachados (sin enviar `dispatched=0`). Con "Despachados" desmarcado, el listado SHALL consultar solo reportes con `despachado` falso; los despachados en la sesión SHALL desaparecer al actualizar.

#### Scenario: Mostrar despachados por defecto
- **WHEN** el usuario abre el despacho manual RA
- **THEN** "Despachados" está marcado y la petición no envía `dispatched=0`, por lo que la lista incluye reportes despachados y no despachados

#### Scenario: Ocultar despachados
- **WHEN** el usuario desmarca "Despachados"
- **THEN** la petición envía `dispatched=0` y la lista contiene solo reportes no despachados

#### Scenario: Recién despachado desaparece tras actualizar
- **WHEN** el usuario despacha un reporte y se refresca la lista con "Despachados" desmarcado
- **THEN** ese reporte ya no aparece en el listado

### Requirement: Contrato paginado de reportes RA
`GET /ra/reportes` SHALL aceptar `area_id`, `limit=min,max`, `order`, `direction`, `search_field`, `search_op`, `search_value` y `dispatched`, validar los campos contra una lista blanca, ordenar con desempate estable (por defecto por `folio` descendente con desempate `folio`, `iddt`) y devolver `{ data, total, counts }`, con `total` del conjunto filtrado y `counts` del área (`all`, `notDispatched`). Sin `dispatched=0` la respuesta incluye también los despachados.

#### Scenario: Consulta paginada y filtrada
- **WHEN** se envía `GET /ra/reportes` con `area_id`, `limit`, búsqueda, orden y filtro de despachados
- **THEN** la respuesta contiene solo las filas de esa página que cumplen los filtros, `total` del conjunto filtrado y `counts` del área completa

#### Scenario: Orden por defecto por folio descendente
- **WHEN** se envía `GET /ra/reportes` sin `order` o con un `order` fuera de la lista blanca
- **THEN** las filas se ordenan por `folio` descendente con desempate `iddt`, de modo que la primera página muestra los folios más recientes

#### Scenario: Orden con desempate estable
- **WHEN** varias filas comparten el valor del campo de orden
- **THEN** el orden añade un desempate por `folio` e `iddt` para que las páginas no repitan ni omitan filas

#### Scenario: Campo fuera de lista blanca
- **WHEN** la petición envía un campo de orden o búsqueda no permitido
- **THEN** el backend lo ignora, responde sin fallar y aplica el orden por defecto (`folio` descendente) o no aplica búsqueda

#### Scenario: Búsqueda numérica de demorat
- **WHEN** la petición busca `demorat` con `search_op` igual a `==`, `>=` o `<=` y un valor numérico
- **THEN** se filtran los reportes comparando `demorat` numéricamente
