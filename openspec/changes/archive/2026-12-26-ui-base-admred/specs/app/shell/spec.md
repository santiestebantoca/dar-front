# Spec Delta

## MODIFIED Requirements

### Requirement: Presentación inicial y estado de carga global
En una carga de navegación inicial la aplicación SHALL mostrar la pantalla de presentación con el texto "DAR" durante 2 segundos antes del contenido. Mientras exista al menos una petición HTTP en curso o una navegación resolviéndose, SHALL mostrarse una barra de progreso superior no bloqueante; la barra aparecerá de forma automática a partir de la actividad de la red y del router, sin que los componentes sumen o resten manualmente un contador global y sin bloquear la interacción del usuario.

#### Scenario: Carga inicial por navegación
- **WHEN** la aplicación se abre con una navegación nueva
- **THEN** aparece la presentación "DAR" durante 2 segundos y luego la vista solicitada

#### Scenario: Recarga o navegación atrás
- **WHEN** la aplicación se carga por recarga o historial del navegador
- **THEN** la presentación inicial no se muestra

#### Scenario: Operación en curso
- **WHEN** hay una petición HTTP o una navegación en curso
- **THEN** se muestra la barra de progreso superior, la interacción del usuario permanece habilitada y la barra se oculta al finalizar la actividad
