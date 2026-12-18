# Tasks

## 1. Validación de artefactos del cambio

- [x] 1.1 Verificar que `proposal.md`, `design.md`, `tasks.md` y los 15 archivos `specs/<capability>/spec.md` listados en la propuesta existen y que cada uno declara `## Purpose` y `## ADDED Requirements` (comprobación: `Get-ChildItem openspec/changes/documentar-funcionalidad-existente -Recurse`).
- [x] 1.2 Ejecutar `openspec validate documentar-funcionalidad-existente --strict` y corregir cualquier error de formato, requisito sin escenario o descripción demasiado extensa hasta obtener validación estricta exitosa.
- [x] 1.3 Verificar con `git status --short` que el cambio solo agrega archivos bajo `openspec/changes/documentar-funcionalidad-existente/` y no modifica código fuente, dependencias ni configuración de la aplicación.

## 2. Revisión de especificaciones por dominio

- [x] 2.1 Revisar `specs/auth/session/spec.md` y `specs/app/shell/spec.md` contra `src/router/index.js`, `src/stores/auth.js`, `src/views/auth/**` y `src/App.vue`, confirmando login dual, guardias, personificación, inactividad, inicio por rol y manejo global de errores.
- [x] 2.2 Revisar `specs/admin/catalogs/spec.md`, `specs/admin/users/spec.md`, `specs/admin/zonas/spec.md` y `specs/admin/destinatarios/spec.md` contra `src/views/admin/**` y `src/stores/admin*.js`, confirmando filtros, paginación, asistentes, asociaciones, bloqueo/eliminación y metadatos.
- [x] 2.3 Revisar `specs/buzon/home/spec.md`, `specs/buzon/ra-reportes/spec.md` y `specs/buzon/tp-reportes/spec.md` contra `src/views/buzon/**` y `src/stores/buzon*.js`, confirmando contadores, asignaciones, filtros, orden, actualización, cierre RA y operaciones TP.
- [x] 2.4 Revisar `specs/despachador/areas/spec.md`, `specs/despachador/recipients/spec.md`, `specs/despachador/ra-dispatch/spec.md`, `specs/despachador/tp-dispatch/spec.md` y `specs/despachador/area-sms/spec.md` contra `src/views/despachador/**` y `src/stores/despachador*.js`, confirmando árboles, conmutador automático, asignaciones, despachos manuales, silenciado y SMS.
- [x] 2.5 Revisar `specs/dashboard/monitoring/spec.md` contra `src/views/dashboard/**` y `src/stores/dashboard.js`, confirmando periodos, tablas vigiladas, perfiles de scripts y SMS y acciones de borrado.
- [x] 2.6 Contrastar los requisitos con los controladores y modelos del backend web2py en `D:/proyectos/web2py/applications/dar`, confirmando login, autorización, listados, cierre RA, operaciones TP, despacho y dashboard.

## 3. Cierre de hallazgos documentales

- [x] 3.1 Si la revisión detecta requisitos inexactos, actualizar el `spec.md` afectado y volver a ejecutar `openspec validate documentar-funcionalidad-existente --strict` hasta que pase.
- [x] 3.2 Confirmar que `design.md` mantiene la lista de riesgos e inconsistencias alineada con lo observado en las especificaciones y en el backend web2py, y que las preguntas abiertas no bloquean el archivo del cambio.

## Revisión retrospectiva (2026-12-17)

Revisión ejecutada después del archivo, con lectura estática del cliente y del backend web2py:

- **Conformes (4):** `admin/catalogs`, `app/shell`, `buzon/home`, `despachador/area-sms`.
- **Corregidas (11):** `auth/session`, `admin/users`, `admin/zonas`, `admin/destinatarios`, `buzon/ra-reportes`, `buzon/tp-reportes`, `dashboard/monitoring`, `despachador/areas`, `despachador/recipients`, `despachador/ra-dispatch`, `despachador/tp-dispatch`.
- **Hallazgo de severidad alta corregido:** `despachador/tp-dispatch` atribuía al buscador TP los campos `LIMITADOS` y `NHPLUS`, inexistentes en `TpManual.vue` (solo en RA); también se aclaró que ordenar por `fabricante`/`alarma` no tiene efecto por faltar claves mapeadas.
- **Hallazgos de severidad media corregidos:** ruta de personificación no muestra "Personificado" (solo en el menú global); reglas `request.is_local` del backend omiten también membresía al `smsgrupo` 1 y `registration_key`; `POST /buzon_ra/cierre/` solo exige sesión autenticada, no de destinatario; `DELETE`/recarga del dashboard no esperan al borrado; búsqueda de destinatarios coincide por cualquier término (no todos) y no muestra teléfono.
- **Ajustes menores:** color rojo solo en tabla de escritorio; Metadatos como vista hija; cuerpo JSON directo en `DELETE`; umbral de 40 o más caracteres en cierre RA; apertura TP según `store.data.id`, datos previos no limpiados, códigos vacíos activan Cierre y etiqueta visible "Identifictivo"; `periodo=1` solo al entrar a la ruta; `profile` muestra Antigüedad solo si `minfecha` es verdadero; `DELETE` de `pendiente` borra todo `creado` distinto de hoy; etiquetas reales del árbol del despachador y cabecera oculta en móvil; recarga de asignaciones una sola vez tras el lote; `seleccionar todo` ignora la búsqueda local; diálogo de destinatarios restablece filtro solo al montar; icono de recibido para cualquier `recibo` verdadero; ajustes de redacción en `design.md`.
- Se regeneraron las especificaciones principales bajo `openspec/specs/` desde las deltas corregidas y se actualizó también la copia archivada.
- Validación: `openspec validate --specs --strict` → 15 passed, 0 failed.

## Workflow follow-up

- Archivar el cambio con `openspec archive documentar-funcionalidad-existente` una vez aprobada la documentación, para crear las especificaciones principales bajo `openspec/specs/`. (Completado el 2026-12-16 con `openspec-archive-change`.)
- Verificar que las 15 capacidades aparecen en `openspec/specs/` con su `Purpose` y requisitos tras el archivo.
- Abrir cambios OpenSpec independientes para corregir los riesgos priorizados en `design.md` si el equipo decide abordarlos.
