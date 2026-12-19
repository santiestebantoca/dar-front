# Tasks

## 1. Infraestructura de iconos

- [x] 1.1 Instalar `unplugin-icons`, `unplugin-vue-components` y `@iconify/json` como `devDependencies` y verificar que `npm ls unplugin-icons unplugin-vue-components @iconify/json` no reporte errores.
- [x] 1.2 Configurar `vite.config.js` con `Icons({ compiler: 'vue3', autoInstall: true })` y `Components({ resolvers: [IconsResolver()], dts: false })`, y verificar que `npm run build` completa sin errores de plugins.
- [x] 1.3 Crear `src/components/commons/unplugin-icons/UIcon.vue` con el mapa explícito de claves `lucide-*` a imports estáticos de `~icons/lucide/...` y warning en desarrollo para claves no registradas; verificar que compila y que una clave registrada renderiza SVG mientras una desconocida emite warning en DEV.

## 2. Componentes base

- [x] 2.1 Refactorizar `src/components/bootstrap/button/Button.vue` para renderizar `icon`/`iconRight` con `<UIcon>` usando claves `lucide-*`, conservando clases `.icon`/`.icon-right` y `--icon-margin`; verificar con `npm run build` y revisión de un botón con icono a ambos lados.
- [x] 2.2 Refactorizar `ButtonIcon.vue`, `DropdownItem.vue` y `Toast.vue` para renderizar sus iconos con `<UIcon>` y verificar que `src/components/bootstrap` (sin contar `icons/bootstrap-icons-1.11.3`) no contiene clases `bi-` generadas para iconos.
- [x] 2.3 Sustituir los SVGs inline de `ButtonBack`, `ButtonCollapse`, `ButtonMenu`, `ButtonPgUp` y `ButtonPgDown` por iconos Lucide equivalentes; verificar que los botones conservan tamaño, rotación de `ButtonCollapse` y acción de clic.
- [x] 2.4 Sustituir el SVG inline de `HeaderUpdateBtn.vue` y el `background-image` de `MonthPicker.vue` por `<ILucideRefreshCw>` y `<ILucideCalendarCheck>` respectivamente; verificar visualmente que mantienen tamaño y alineación.

## 3. Navegación, vistas y datos

- [x] 3.1 Migrar los nombres de icono de navegación y menús (`src/views/admin/base/nav.js`, `src/views/dashboard/base/nav.js`, `AppIndex.vue`, `AppHeader.vue`, `src/views/app/widgets/user/Dialog.vue`, `src/views/app/widgets/user/Dropdown.vue`, `AuthLogin.vue` y `BuzonHome.vue`) a claves `lucide-*`, usando etiquetas estáticas donde el icono es fijo y `<UIcon>` donde viene de datos; verificar que todas las claves dinámicas están en el mapa de `UIcon.vue` y que `npm run build` pasa.
- [x] 3.2 Migrar las vistas de administración (`admin/user`, `admin/destinatario`, `admin/zona`, `AdminHome.vue`, `DashboardHome.vue`) incluidos filtros, `DetailsActions`, grids, `UserNewForm` y los pasos numéricos de ambos asistentes; verificar que no quedan `bi-`, `<bs-icon>` ni nombres Bootstrap en esas carpetas y que los pasos muestran su número en insignia.
- [x] 3.3 Migrar las vistas de buzón y despachador (`RaReportes`, `TpReportes`, `ReporteCierre`, `ReporteCard`, `RaOrdenes`, `RaManual`, `TpManual`, `AreaSms`, `CentralZonaDestinatario`, `ZonaDestinatario`, `GrupoAsignaciones`, `BloqueDespachos`, `DestinatarioList`, `FooterUpdateBtn`, `SearchControl`, `AsignacionDestinatario`, `AreaAutoSwitch`, `DespachadorAreaIndex`, `Breadcrumb` y `Statusinfo`) a Lucide, incluyendo `arrows-collapse`/`arrows-expand` dinámicos, fondos de búsqueda y estados de `Statusinfo`; verificar que no quedan referencias `bi-` ni a `search.svg`, `icon_up.svg`, `icon_warning.svg` o `icon_down.svg`.
- [x] 3.4 Migrar `AuthLogin.vue`, `Contactos.vue` e `Impersonate*` para reemplazar `person.svg`, `lock.svg`, el toggle `eye`/`eye-slash` y los iconos de impersonación por Lucide; verificar que no quedan referencias a `person.svg`/`lock.svg` y que el toggle de contraseña sigue funcionando.
- [x] 3.5 Registrar en `UIcon.vue` todas las claves `lucide-*` usadas desde datos/`computed`/`v-for` (navegación, acciones de usuario, wizard/estado, filtros, report cards, etc.); verificar que no aparece el warning de icono no registrado durante la navegación de prueba.

## 4. Limpieza y verificación final

- [x] 4.1 Retirar el registro global de `bs-icon`, eliminar `src/components/bootstrap/icons/Icon.vue` y la carpeta `src/components/bootstrap/icons/bootstrap-icons-1.11.3/`, y verificar que no quedan referencias a `bs-icon`, `bsIcon`, `bi-` ni `bootstrap-icons` en `src` (revisar también comentarios de código).
- [x] 4.2 Ejecutar `npm run build` y verificar que compila sin errores y que en `dist` no se emiten fuentes `bootstrap-icons` ni clases `bi-` como parte del bundle de iconos.
- [x] 4.3 Revisar visualmente en escritorio y móvil login, inicio, administración (grids, filtros, detalles, asistentes), buzón y despachador; confirmar que no hay iconos vacíos, desalineados o de tamaño incorrecto y que los colores se heredan correctamente.

## Workflow follow-up

- Archivar el cambio cuando la revisión y las verificaciones estén aprobadas.
