# Spec Delta

## MODIFIED Requirements

### Requirement: Carga y filtros de reportes TP manuales
`/despachador/areas/:id/tp/reportes/manual` SHALL consultar `GET /tp/reportes?area_id=` antes de renderizar y mapear 15 columnas. SHALL ofrecer actualización con obsolescencia de 60 s, filtro "Despachados" (marcado por defecto, de modo que el listado inicial incluye también los reportes despachados) y búsqueda por `numero`, `identificativo`, `zona`, `modelo`, `alarma`, `pendientes`, `piezas`, `direccion`, `cerradura`, `categoria`, `soporte`, `fecha_averia` y `tiempo`.

#### Scenario: Actualizar reportes TP manuales
- **WHEN** el usuario pulsa "Actualizar" o han pasado más de 60 segundos desde la última actualización
- **THEN** el botón muestra estado obsoleto y al pulsarlo se consulta nuevamente el endpoint y se limpia la marca

#### Scenario: Filtrar por número telefónico
- **WHEN** el usuario selecciona el campo `numero` e introduce un valor
- **THEN** se muestran los reportes cuyo `numero_telefonico` contiene el valor sin distinguir mayúsculas

#### Scenario: Mostrar despachados por defecto
- **WHEN** el usuario abre el despacho manual TP
- **THEN** "Despachados" está marcado y la petición no envía `dispatched=0`, por lo que la lista incluye reportes despachados y no despachados

#### Scenario: Filtrar despachados
- **WHEN** el usuario desmarca "Despachados"
- **THEN** se ocultan los reportes con `despachado` verdadero, incluidos los despachados en la sesión tras actualizar

### Requirement: Ordenamiento de reportes TP manuales
El listado SHALL ofrecer ordenar por `id` (por defecto ascendente), `numero_telefonico`, `zona`, `identificativo`, `modelo`, `alarma` (mapeada a `codigos_de_alarma`), `estados_pendientes`, `categoria` o `soporte`. El orden SHALL resolverse en servidor y reiniciar la página a la 1; `fabricante` SHALL retirarse del menú por no estar mapeada.

#### Scenario: Ordenar reportes TP manuales por zona
- **WHEN** el usuario elige ordenar por `zona`
- **THEN** la petición envía el orden por `zona` y la lista se ordena por las zonas de los reportes

#### Scenario: Ordenar por alarma
- **WHEN** el usuario elige ordenar por `alarma`
- **THEN** la petición envía el orden por `codigos_de_alarma` y la lista se ordena por ese campo

#### Scenario: Cambiar el orden reinicia la página
- **WHEN** el usuario cambia el orden estando en una página mayor que 1
- **THEN** la nueva petición usa `limit=0,20`

## ADDED Requirements

### Requirement: Paginación en servidor de reportes manuales TP
El listado SHALL solicitar `GET /tp/reportes` con `limit=min,max` de 20 registros por página, mostrar controles anterior/siguiente y el texto `inicio-fin de total`, limpiar la selección al cambiar de página y conservar la página actual al actualizar. Búsqueda, orden y filtro "Despachados" SHALL resolverse en servidor sobre todo el conjunto y reiniciar a la página 1.

#### Scenario: Carga paginada inicial
- **WHEN** el usuario abre el despacho manual TP
- **THEN** la petición incluye `limit=0,20`, `order=id`, `direction=asc` y no envía `dispatched=0`; "Despachados" está marcado y se muestran los reportes del área incluidos los despachados, la página 1 con hasta 20 tarjetas, el texto de paginación `1-N de total` y el botón anterior deshabilitado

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

### Requirement: Contrato paginado de reportes TP
`GET /tp/reportes` SHALL aceptar `area_id`, `limit=min,max`, `order`, `direction`, `search_field`, `search_value` y `dispatched`, validar los campos contra una lista blanca, ordenar con desempate estable por `id` (por defecto `id` ascendente) y devolver `{ data, total, counts }`, con `total` del conjunto filtrado y `counts` del área (`all`, `notDispatched`). Sin `dispatched=0` la respuesta incluye también los despachados.

#### Scenario: Consulta paginada y filtrada
- **WHEN** se envía `GET /tp/reportes` con `area_id`, `limit`, búsqueda, orden y filtro de despachados
- **THEN** la respuesta contiene solo las filas de esa página que cumplen los filtros, `total` del conjunto filtrado y `counts` del área completa

#### Scenario: Orden con desempate estable
- **WHEN** varias filas comparten el valor del campo de orden
- **THEN** el orden añade un desempate por `id` para que las páginas no repitan ni omitan filas

#### Scenario: Campo fuera de lista blanca
- **WHEN** la petición envía un campo de orden o búsqueda no permitido
- **THEN** el backend lo ignora, responde sin fallar y aplica el orden por defecto (`id` ascendente) o no aplica búsqueda
