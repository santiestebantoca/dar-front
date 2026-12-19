# Tasks

## 1. Backend: contrato paginado y filtros

- [x] 1.1 Extender `reportes_ra` y `reportes_tp` en `web2py/applications/dar/modules/db/despachador.py` para aceptar `order`, `direction`, `search_field`, `search_value` (y `search_op` en RA) y `dispatched`, con listas blancas separadas y sin interpolar nombres de campo; verificar que un campo desconocido se ignora y que la respuesta sigue siendo válida.
- [x] 1.2 Añadir desempate estable al orden (RA `folio, iddt`; TP `id`) y comprobar con un área de más de una página que dos páginas consecutivas no repiten ni omiten filas, tanto con orden por defecto como con otro campo.
- [x] 1.3 Calcular `total` sobre el conjunto filtrado y `counts: { all, notDispatched }` solo por `area_id`; verificar que buscar o marcar "Despachados" cambia `total` y las filas, pero no `counts`.
- [x] 1.4 Resolver la búsqueda de `demorat` en RA con cast numérico para `==`, `>=` y `<=`, ignorando valores no numéricos; verificar los tres operadores y un valor inválido contra el backend.
- [x] 1.5 Verificar que sin `limit` el endpoint sigue devolviendo todas las filas (compatibilidad con el frontend anterior) y que la consulta de conteo no incluye `orderby` ni `limitby`.

## 2. Stores

- [x] 2.1 Extender `src/use/usePagination.js` con un parámetro opcional de tamaño de página (10 por defecto) y comprobar que las grillas de admin conservan su comportamiento.
- [x] 2.2 Actualizar `src/stores/despachador-ra-reportes.js`: usar `usePagination(20)`, enviar `limit`, orden, búsqueda y `dispatched`, actualizar `total`/`counts`, eliminar el filtrado y orden con `tidy` y la excepción de `despachos.processed`, y reiniciar página al cambiar búsqueda/orden/`showAll` conservándola en `actualizar()`. Verificar en consola que cada cambio dispara una sola petición con los params esperados.
- [x] 2.3 Actualizar `src/stores/despachador-tp-reportes.js` con el mismo contrato TP y eliminar el filtrado/orden con `tidy` y `processed`; verificar que `alarma` se envía como `codigos_de_alarma`.
- [x] 2.4 Limpiar en ambos stores el estado `processed`/`setProcessed` si queda sin uso, sin tocar `despachador-ra-ordenes`; verificar que no quedan referencias huérfanas en `src/`.

## 3. Vistas

- [x] 3.1 Añadir la barra de paginación (texto `inicio-fin de total` y botones anterior/siguiente) en `RaManual.vue` para escritorio y móvil, limpiar `selection.reportes` al cambiar de página y reiniciar página al montar; verificar con un área de más de 20 reportes que los botones se deshabilitan en los extremos y que la selección desaparece al paginar.
- [x] 3.2 Añadir la misma barra en `TpManual.vue`, retirar `fabricante` de `orderFields` y mantener `alarma` en el menú; verificar que ordenar por `alarma` envía `order=codigos_de_alarma` y que `fabricante` ya no aparece.
- [x] 3.3 Verificar en ambas vistas que el texto de paginación y los contadores del encabezado coinciden con la respuesta del servidor, que "Actualizar" conserva la página y que los recién despachados desaparecen tras refrescar con "Despachados" desmarcado.

## 4. Verificación de integración

- [x] 4.1 Con el backend levantado y un área con más de 20 reportes RA y TP, recorrer el flujo completo en escritorio y móvil: paginar, buscar (incluido `demorat>=` en RA), ordenar, filtrar despachados, despachar y refrescar; comprobar que no hay errores en consola ni peticiones duplicadas.
- [x] 4.2 Revisar que las specs de `despachador/ra-dispatch` y `despachador/tp-dispatch` reflejan el comportamiento implementado y que `openspec validate paginacion-servidor-reportes-manuales --strict` pasa sin advertencias.

## 5. Ajustes de comportamiento por defecto

- [x] 5.1 En `reportes_ra` (backend), aplicar orden por defecto `folio` descendente con desempate `folio, iddt` cuando no se envía `order` o el campo no está en la lista blanca; verificar que la primera página muestra los folios mayores y que dos páginas consecutivas no repiten ni omiten filas.
- [x] 5.2 En los stores y vistas RA/TP, inicializar `showAll` en `true` para que "Despachados" esté marcado y la petición inicial no envíe `dispatched=0`; en RA inicializar `orderObj` en `{ field: 'folio', direction: 'desc' }` y asegurar que el menú de orden permita alternar a ascendente sin quedar fijado en el valor por defecto; en TP mantener `id` ascendente.
- [x] 5.3 Verificar en RA y TP que la carga inicial muestra despachados y el orden esperado, que desmarcar "Despachados" envía `dispatched=0` y oculta los recién despachados tras actualizar, y que `npm run build` y `openspec validate paginacion-servidor-reportes-manuales --strict` pasan.

## Workflow follow-up

- Archivar el change cuando la verificación esté completa y sincronizar las specs principales.
