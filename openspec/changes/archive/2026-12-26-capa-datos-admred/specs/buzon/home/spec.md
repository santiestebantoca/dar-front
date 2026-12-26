# Spec Delta

## MODIFIED Requirements

### Requirement: Carga inicial del módulo de buzón
Al entrar a `/buzon`, la aplicación SHALL consultar `GET /buzon/claves` e interpretar cada fila de `data` como un objeto con nombre `{ id, clave, tipo_clave, descripcion }`. La vista hija del módulo (inicio o reportes) SHALL NOT renderizarse hasta que la carga de claves se complete con éxito. La cabecera SHALL mostrar el título "Buzón" y un breadcrumb que en el inicio muestra "Bienvenido" y en las vistas de reportes permite alternar entre "RA Reportes" y "TP Reportes" mediante un menú desplegable, además de un enlace de inicio al buzón.

#### Scenario: Carga exitosa de claves
- **WHEN** el destinatario autenticado entra a `/buzon`
- **THEN** se consulta `GET /buzon/claves`, se guardan las claves como objetos con nombre y se renderiza la vista hija solicitada

#### Scenario: Fallo de carga de claves
- **WHEN** `GET /buzon/claves` falla
- **THEN** la vista hija no se renderiza y se muestra la notificación global de error

#### Scenario: Cambiar entre RA y TP desde el breadcrumb
- **WHEN** el destinatario está en `/buzon/ra/reportes` o `/buzon/tp/reportes`
- **THEN** el breadcrumb muestra un enlace para cambiar al otro tipo de reportes
