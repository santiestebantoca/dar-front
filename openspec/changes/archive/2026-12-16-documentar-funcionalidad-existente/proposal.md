# Proposal

## Why

La aplicación DAR (Vue 3 + Vite + Pinia) no tiene especificaciones OpenSpec que describan su comportamiento. Esto dificulta entender el alcance funcional, evaluar cambios futuros sin romper comportamiento existente y distinguir decisiones intencionales de inconsistencias accidentales detectadas en el código. Se necesita una línea base documental que refleje la funcionalidad tal como está implementada hoy, sin modificar el código de la aplicación.

## What Changes

- Se crean especificaciones base para toda la aplicación existente: autenticación y sesión, shell/navegación, módulo de buzón (RA y TP), módulo de despachador (áreas, asignaciones, despachos manuales y SMS), módulo de dashboard y módulo de administración (usuarios, zonas y destinatarios).
- Cada especificación describe el comportamiento observable real (rutas, flujos, validaciones, mensajes, endpoints consumidos, estados de carga/error/vacío y acciones), incluyendo las limitaciones actuales cuando forman parte del comportamiento ejecutado.
- Se documentan en el diseño los hallazgos, inconsistencias y posibles defectos detectados durante el levantamiento, sin corregirlos en este cambio.
- No se modifica código fuente de la aplicación, dependencias ni configuración de ejecución.

## Capabilities

### New Capabilities

- `auth/session`: inicio y cierre de sesión de usuario y destinatario, restauración de sesión, guardias de navegación por tipo de usuario, personificación, expiración por inactividad y páginas de sesión expirada/no autorizado.
- `app/shell`: shell de la aplicación, inicio por rol, cabecera y menú de usuario, widgets de información/descarga/contactos, pantalla de presentación, notificaciones globales, indicador global de carga y manejo común de errores HTTP.
- `admin/catalogs`: catálogos de administración cargados por sesión (roles, grupos de intervención, grupos de mensajería, territorios y áreas administradas) y filtrado de áreas por territorio.
- `admin/users`: listado, filtrado, paginación, alta en asistente, detalle, edición, asociación de áreas y grupos, bloqueo/desbloqueo y eliminación de usuarios del sistema.
- `admin/zonas`: listado, filtrado, paginación, alta, detalle, edición, metadatos y eliminación de zonas.
- `admin/destinatarios`: listado, filtrado, paginación, alta en asistente, detalle, edición, asociación de áreas/grupos de mensajería/grupos de intervención y eliminación de destinatarios.
- `buzon/home`: inicio del buzón del destinatario, contadores de pendientes por RA/TP, árbol de navegación, diálogo de asignaciones y búsqueda/selección de claves de cierre.
- `buzon/ra-reportes`: listado de reportes RA del destinatario, filtros, ordenamiento, actualización manual, expansión de datos y cierre de reporte con clave.
- `buzon/tp-reportes`: listado de reportes TP del destinatario, filtros, ordenamiento, actualización manual y detalle/operaciones del reporte por pestañas (pendiente, cierre, mantenimiento).
- `despachador/areas`: árbol de áreas por territorio, filtro por territorio, indicadores de modo automático/manual, detalle de área, conmutador de despacho automático con historial y árbol de acciones por área.
- `despachador/recipients`: búsqueda, filtrado por grupos, selección, drag & drop y activación/desactivación de destinatarios del área, y visualización de despachos con opción de silenciar.
- `despachador/ra-dispatch`: asignaciones RA a centrales/zonas (drag & drop y flujo móvil) y despacho manual de reportes RA y órdenes de servicio RA.
- `despachador/tp-dispatch`: asignaciones TP a zonas (drag & drop y flujo móvil) y despacho manual de reportes TP.
- `despachador/area-sms`: envío de SMS del área a destinatarios seleccionados con filtro por grupos y búsqueda por nombre.
- `dashboard/monitoring`: tablas vigiladas con limpieza de registros, perfil de ejecución de scripts por periodo y perfil de procesamiento de SMS por periodo.

### Modified Capabilities

- Ninguna. No existen capacidades previas en `openspec/specs/`.

## Impact

- Documentación: nuevo cambio OpenSpec en `openspec/changes/documentar-funcionalidad-existente/` con `proposal.md`, archivos de especificación bajo `specs/`, `design.md` y `tasks.md`.
- Código de la aplicación: sin cambios. Se documenta el comportamiento actual de `src/router`, `src/stores`, `src/views`, `src/components` y `src/use`.
- Sistemas externos referenciados: API web2py (aplicación `dar` en `D:/proyectos/web2py/applications/dar`) configurada mediante `VITE_API_URL`, autenticación basada en cookie de sesión con validación LDAP y almacenamiento local del navegador (`localStorage`) para preferencias e historiales.
- Dependencias: sin cambios (`vue`, `vue-router`, `pinia`, `axios`, `bootstrap`, `chart.js`, `vue-chartjs`, `@tidyjs/tidy`, `vanillajs-datepicker`).
