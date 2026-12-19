# Proposal

## Why

Las vistas de despacho manual RA y TP descargan todos los reportes pendientes del área en una sola petición y filtran, ordenan y cuentan en el cliente. Con áreas grandes el payload y el trabajo del navegador crecen sin límite. El backend ya acepta `limit` en `/ra/reportes` y `/tp/reportes`, pero el frontend no lo usa y el servidor no soporta búsqueda, orden ni filtro de despachados.

## What Changes

- El listado de despacho manual RA y TP pasa a paginarse en servidor con `limit=min,max` y muestra controles de página y el texto `inicio-fin de total`.
- La búsqueda, el orden, el filtro "Despachados" y los contadores del encabezado (`Pendientes`, `No despachados`) se resuelven en el backend sobre el conjunto completo del área, no sobre la página cargada.
- `GET /ra/reportes` y `GET /tp/reportes` aceptan nuevos parámetros de orden, dirección, búsqueda y filtro de despachados, validados con lista blanca, y devuelven `{ data, total, counts }`.
- El orden del servidor incluye un desempate estable para que la paginación no repita ni omita filas.
- Por defecto, el listado RA ordena por `folio` descendente (folios más recientes primero) y "Despachados" inicia marcado en RA y TP, mostrando también los reportes despachados.
- **BREAKING (comportamiento)**: con "Despachados" desmarcado, los reportes recién despachados en la sesión dejan de permanecer visibles; tras actualizar ya no aparecen en la lista. Por defecto "Despachados" está marcado.
- Se corrige el ordenamiento TP: `alarma` se mapea a `codigos_de_alarma` y `fabricante` se retira del menú de orden por no estar seleccionado ni mapeado.
- Al cambiar de página se limpia la selección de reportes; "Actualizar" conserva la página actual.

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `despachador/ra-dispatch`: la carga del despacho manual RA pasa a ser paginada en servidor; búsqueda, orden, filtro de despachados y contadores se resuelven en el backend; se amplía el contrato de `/ra/reportes`.
- `despachador/tp-dispatch`: la carga del despacho manual TP pasa a ser paginada en servidor; búsqueda, orden, filtro de despachados y contadores se resuelven en el backend; se corrige el ordenamiento por `fabricante`/`alarma` y se amplía el contrato de `/tp/reportes`.

## Impact

- Backend web2py: `applications/dar/modules/db/despachador.py` (`reportes_ra`, `reportes_tp`). Los controllers `ra.py` y `tp.py` ya reenvían `vars`.
- Frontend: `src/stores/despachador-ra-reportes.js`, `src/stores/despachador-tp-reportes.js`, `src/use/usePagination.js`, `src/views/despachador/area/ra/reportes/manual/RaManual.vue` y `src/views/despachador/area/tp/reportes/manual/TpManual.vue`.
- Contrato HTTP de `GET /ra/reportes` y `GET /tp/reportes`: nuevos parámetros y campo `counts` en la respuesta.
- Specs: `openspec/specs/despachador/ra-dispatch/spec.md` y `openspec/specs/despachador/tp-dispatch/spec.md`.
- Sin dependencias nuevas ni cambios de esquema de base de datos.
