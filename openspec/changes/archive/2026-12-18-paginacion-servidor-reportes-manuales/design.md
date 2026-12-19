# Design

## Context

Ver `proposal.md` para la motivación. Estado actual relevante:

- `RaManual.vue` y `TpManual.vue` consumen stores Pinia (`despachador-ra-reportes`, `despachador-tp-reportes`) que descargan todo el listado del área y aplican filtros, orden y contadores con `@tidyjs/tidy` en un `computed`.
- El backend (`web2py/applications/dar/modules/db/despachador.py`) ya acepta `limit=min,max` en `reportes_ra` y `reportes_tp`, y devuelve `{ data, total }`, pero el frontend ignora `total` y no envía `limit`. Los controllers `ra.py` y `tp.py` ya pasan `vars` al módulo.
- No hay `ORDER BY` en esas consultas; la vista `wspendiente_central` tiene clave `(folio, iddt)` y `tppendiente_area` tiene `id`.
- `demorat` está declarado como campo de texto en la vista `wspendiente_central`; el cliente lo compara con `Number()`.
- El admin ya usa paginación en servidor con `src/use/usePagination.js` y los botones `bs-btn-pg-down`/`bs-btn-pg-up`.
- No hay tests automatizados en el repo.

## Goals / Non-Goals

**Goals:**

- Reducir el payload de `GET /ra/reportes` y `GET /tp/reportes` a una página de 20 registros.
- Mantener búsqueda, orden, filtro "Despachados" y contadores correctos sobre todo el conjunto del área.
- Garantizar paginación estable (sin filas repetidas ni omitidas).
- Compartir el contrato entre RA y TP con listas blancas separadas.
- Corregir el ordenamiento TP por `alarma` y retirar `fabricante` del menú.
- Por defecto RA ordena por `folio` descendente y "Despachados" inicia marcado en RA y TP.

**Non-Goals:**

- Cambiar tarjetas, endpoints de despacho (`POST /ra/despachado`, `/tp/despachado`), asignaciones ni buzón.
- Agregar `fabricante` a las columnas mapeadas o a las tarjetas TP.
- Paginar `ra/ordenes`, `tp/ordenes` ni los listados de buzón.
- Cambios de esquema o índices de base de datos.

## Decisions

### 1. Paginación clásica en servidor con `limit`

Se reutiliza `limit=min,max` ya soportado por `limitby()` y se agregan botones anterior/siguiente y texto `inicio-fin de total`, igual que en `UsersGrid`/`ZonasGrid`. Tamaño de página: 20.

Alternativas descartadas:

- **Cargar más incremental**: reduce el payload inicial pero la lista crece sin límite y la búsqueda/orden siguen dependiendo de lo cargado.
- **Paginar solo en cliente**: no reduce los registros que viajan del servidor.

### 2. Búsqueda, orden, filtro y contadores en servidor

`GET /ra/reportes` y `GET /tp/reportes` aceptan:

- `area_id` (existente)
- `limit=min,max` (existente)
- `order`, `direction` (`asc`/`desc`)
- `search_field`, `search_value` y, en RA, `search_op` (`contains` por defecto, `==`, `>=`, `<=` para `demorat`)
- `dispatched=0` para excluir despachados; ausente o distinto de `0` no filtra. Por defecto el frontend mantiene `showAll=true` ("Despachados" marcado), por lo que no envía `dispatched=0` y muestra también los despachados; al desmarcarlo envía `dispatched=0`

Respuesta: `{ data, total, counts: { all, notDispatched } }`.

- `total` es el conteo del conjunto **filtrado** (área + búsqueda + filtro de despachados) y alimenta el texto de paginación.
- `counts` se calcula solo con `area_id` y alimenta `Pendientes` y `No despachados`, manteniendo el comportamiento actual de que esos contadores no cambian al buscar o filtrar.

Alternativa descartada: un endpoint separado de contadores; añade una petición y coordinación de carga sin beneficio claro.

### 3. Listas blancas y mapeo de campos

Cada endpoint define su mapa de campos permitidos y los aplica con objetos de campo de web2py (sin interpolar nombres en SQL). Un campo desconocido se ignora y se usa el orden por defecto / sin búsqueda.

- RA orden: `folio` (defecto descendente), `planta -> nombpta`, `zona`, `problema`, `grupo`.
- RA búsqueda: los campos de `searchFields`; `planta -> nombpta`, `telf_localiz -> telfloca`; `demorat` con comparadores numéricos.
- TP orden: `id` (defecto ascendente), `numero_telefonico`, `zona`, `identificativo`, `modelo`, `alarma -> codigos_de_alarma`, `estados_pendientes`, `categoria`, `soporte`.
- TP búsqueda: los campos de `searchFields`, con `alarma -> codigos_de_alarma` y `fecha_averia -> fecha_averia_sigetp`.

Si `order` no se envía o no pertenece a la lista blanca, el backend aplica el orden por defecto: en RA `folio` descendente con desempate `folio, iddt`; en TP `id` ascendente.

Para `fabricante` en TP se elige **retirarlo del menú** en lugar de agregarlo al `SELECT`: el backend no lo selecciona, la tarjeta no lo muestra y hacerlo obligaría a cambiar el contrato de 15 columnas.

### 4. Orden estable

Siempre se añade un desempate al `ORDER BY`: en RA `folio, iddt` (con `iddt` ascendente como desempate); en TP `id`. Sin esto, `SELECT DISTINCT ... LIMIT` sin orden total puede repetir u omitir filas entre páginas. La consulta de conteo se construye con los mismos `q` pero sin `orderby` ni `limitby`.

### 5. Store y sincronización con la vista

- Se usa `usePagination` con un parámetro opcional de tamaño de página (por defecto 10 para no romper el admin; los stores de reportes pasan 20).
- El store guarda `page = reactive(usePagination(20))`, `orderObj`, `search`, `showAll` y `area_id`; `get()` arma los params y actualiza `page.total`, `counts` y `data_`. `showAll` inicia en `true` en ambos stores ("Despachados" marcado) y `orderObj` inicial es `{ field: 'folio', direction: 'desc' }` en RA y `{ field: 'id', direction: 'asc' }` en TP.
- En las vistas, `showAll=true` evita enviar `dispatched=0` en la carga inicial; el menú de orden RA permite alternar desde `folio desc` a ascendente sin quedar fijado en el valor por defecto.
- Se elimina el `tidy` de filtrado/orden del `computed`.
- Los watchers de búsqueda, orden y `showAll` llaman `page.first()` y luego `get()`. La carga inicial y el cambio de área también reinician a página 1.
- `actualizar()` conserva la página actual.
- Se elimina la excepción de `despachos.processed` en el filtro; `processed` queda sin uso en estos dos stores (no se toca `despachador-ra-ordenes`).

### 6. Selección y UI

- Al cambiar de página se limpia `selection.reportes`, igual que al cambiar búsqueda o filtro.
- La barra de paginación se ubica en la barra superior de `Overview` en escritorio y en un pie visible en móvil, reutilizando los botones de paginación del admin.
- `RaManual` y `TpManual` reinician página al montarse, porque el store Pinia persiste entre navegaciones.

## Risks / Trade-offs

- **`demorat` es texto en la vista** → validar que el valor sea numérico y usar cast explícito en la comparación; un valor inválido no aplica filtro.
- **Sensibilidad a mayúsculas del `LIKE`** depende de la colación de la base → verificar contra el backend; si hace falta, normalizar con `LOWER()` como hacía el cliente con `toUpperCase()`.
- **Coste de `DISTINCT` + `ORDER BY` + `LIMIT`** → el conjunto ya se traía completo antes; si aparece lentitud, revisar plan de consulta e índices en una tarea aparte.
- **Cambio de comportamiento aceptado**: por defecto "Despachados" está marcado y se muestran también los despachados; al desmarcarlo, los recién despachados desaparecen al refrescar.
- **Sin tests automatizados** → verificación manual contra el backend levantado con un área de más de 20 reportes.

## Migration Plan

1. Desplegar primero el backend: los nuevos parámetros son opcionales, así que el frontend anterior sigue funcionando (sin `limit` devuelve todo; el backend pasa a ordenar RA por `folio` descendente por defecto, pero el frontend anterior reordena en cliente).
2. Desplegar el frontend con los stores y vistas actualizados.
3. Rollback: revertir el frontend; el backend con parámetros opcionales es compatible hacia atrás.
4. Sin migraciones de base de datos.
