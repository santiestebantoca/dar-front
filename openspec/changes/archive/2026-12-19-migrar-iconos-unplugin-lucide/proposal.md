# Proposal

## Why

El proyecto mantiene una copia vendorizada de la fuente Bootstrap Icons (`src/components/bootstrap/icons/bootstrap-icons-1.11.3`) y construye los iconos a partir de clases `bi-*`, lo que carga una fuente completa y obliga a que componentes y datos usen nombres Bootstrap como cadenas. El proyecto `admred` ya resolvió el mismo problema con `unplugin-icons` + Iconify y una familia SVG tree-shakeada (Lucide). Unificar el enfoque reduce peso de bundle, mejora la consistencia visual y alinea ambos frontales.

## What Changes

- Se incorporan `unplugin-icons`, `unplugin-vue-components` y `@iconify/json` como dependencias de desarrollo, con la configuración de Vite equivalente a `admred`.
- Los iconos estáticos se usan como etiquetas SVG auto-importadas (`<ILucideX />`) y los iconos dinámicos mediante un componente `UIcon` con un mapa explícito de iconos Lucide registrados.
- Los componentes base (`bs-icon`, `bs-btn`, `bs-btn-icon`, `bs-btn-footer`, `bs-dropdown-item`, `bs-toast`) dejan de generar clases `bi-*` y renderizan iconos SVG; los nombres de icono en componentes, vistas, navegación y datos se migran de Bootstrap Icons a Lucide.
- Se reemplazan los usos directos de `<i class="bi-*">`, SVGs inline y assets usados como icono (`person.svg`, `lock.svg`, `search.svg`, `icon_up.svg`, `icon_warning.svg`, `icon_down.svg`) por iconos Lucide. Se conservan los recursos de marca/avatar (`dar.png`, `user.png`).
- Se elimina la fuente vendorizada de Bootstrap Icons y su CSS asociado cuando ya no queden referencias `bi-*`.
- No cambia el comportamiento funcional de la aplicación: solo cambia la implementación y representación visual de los iconos.

## Capabilities

### New Capabilities

<!-- Ninguna: es un refactor de implementación sin cambios de comportamiento. -->

### Modified Capabilities

<!-- Ninguna: los requisitos funcionales de las capacidades existentes no cambian. -->

Refactor puro de implementación: este cambio se marca con `skip_specs: true` en `.openspec.yaml` (no se crean ni modifican especificaciones).

## Impact

- Dependencias de desarrollo: `unplugin-icons`, `unplugin-vue-components`, `@iconify/json`.
- Configuración: `vite.config.js`.
- Componentes compartidos: `src/components/bootstrap/index.js`, `src/components/bootstrap/icons/Icon.vue`, `src/components/bootstrap/button/*`, `src/components/bootstrap/dropdown/DropdownItem.vue`, `src/components/bootstrap/Toast.vue`.
- Nuevo componente: `src/components/commons/unplugin-icons/UIcon.vue`.
- Vistas, navegación y datos con nombres de icono: `src/views/**`, `src/components/DateRangePicker.vue`, `src/components/MonthPicker.vue`, `src/components/bootstrap/form/*` (según usos detectados).
- Assets a retirar o reemplazar: `src/components/bootstrap/icons/bootstrap-icons-1.11.3/**`, `src/assets/images/{person,lock,search,icon_up,icon_warning,icon_down}.svg`.
- Sin cambios en backend, contrato HTTP ni almacenamiento.
