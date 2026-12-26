# dashboard/monitoring Specification

## Purpose

Describe el módulo de dashboard de monitoreo: tablas vigiladas con acciones de limpieza y perfiles de ejecución de scripts y procesamiento de SMS filtrados por periodo.

## Requirements

### Requirement: Entrada y navegación del dashboard
El acceso "Dashboard" desde Inicio SHALL mostrarse solo a usuarios con `admin` verdadero. `/dashboard` SHALL mostrar un menú lateral con "Tablas vigiladas", "Scripts profile" y "SMS profile", un acceso a Inicio y el diálogo de cuenta; el contenido SHALL renderizarse en las rutas hijas `tables`, `scripts` y `sms`. Al entrar a `scripts` o `sms` sin `periodo` SHALL agregarse `?periodo=1`; al cambiar solo el query en la misma ruta no se aplica el valor por defecto y `periodo` queda `undefined`.

#### Scenario: Entrar al dashboard
- **WHEN** un usuario con `admin` verdadero pulsa "Dashboard" en Inicio
- **THEN** se abre `/dashboard` con la vista de inicio y la navegación lateral del dashboard

#### Scenario: Acceso directo sin admin
- **WHEN** un usuario autenticado sin `admin` navega manualmente a `/dashboard`
- **THEN** la ruta se muestra porque solo exige sesión de usuario, aunque el acceso desde Inicio no aparezca

#### Scenario: Periodo por defecto
- **WHEN** se navega a `/dashboard/scripts` o `/dashboard/sms` sin parámetro `periodo`
- **THEN** la ruta se reemplaza agregando `?periodo=1`

### Requirement: Tablas vigiladas
La ruta `/dashboard/tables` SHALL consultar `GET /dashboard/database` y mostrar tarjetas `asignacion` (Registros, Asignaciones inactivas), `pendiente` (Registros, Posibles repetidos) y `profile` (Registros, y Antigüedad solo si `minfecha` es verdadero). Al pulsar una tarjeta SHALL desplegar su acción "BORRAR INACTIVAS" o "BORRAR ANTIGUOS", que SHALL enviar `DELETE /dashboard/database/:tabla` sin confirmación y lanzar `GET /dashboard/database` sin esperar al DELETE.

#### Scenario: Ver métricas de tablas
- **WHEN** el usuario entra a `/dashboard/tables`
- **THEN** se consulta `GET /dashboard/database` y se muestran las tres tarjetas con sus conteos

#### Scenario: Desplegar acción de borrado
- **WHEN** el usuario pulsa una tarjeta de tabla
- **THEN** se muestra el botón de borrado correspondiente a esa tabla

#### Scenario: Borrar registros de una tabla
- **WHEN** el usuario pulsa el botón de borrado de una tarjeta
- **THEN** se envía `DELETE /dashboard/database/:tabla` sin confirmación y se lanza `GET /dashboard/database` sin esperar a que termine el borrado, por lo que pueden mostrarse conteos anteriores

### Requirement: Perfil de ejecución de scripts
La ruta `/dashboard/scripts` SHALL ofrecer un selector de periodo con "Hoy" (`1`), "Ayer" (`2`) y "Esta semana" (`3`), consultar `GET /dashboard/scripts?periodo=<valor>` al montar y al cambiar, y mostrar la tarjeta "pendientes.php" ("Tiempo de ejecución del script") con gráfico de líneas, "Promedio:" y "Máximo:". Mientras la carga esté en curso SHALL NOT mostrar la tarjeta. Un periodo desconocido SHALL mostrar "Seleccionar" en el selector.

#### Scenario: Ver perfil de scripts del día
- **WHEN** el usuario entra a `/dashboard/scripts?periodo=1`
- **THEN** se consulta `GET /dashboard/scripts?periodo=1` y se muestra la tarjeta con el gráfico y los valores de promedio y máximo

#### Scenario: Cambiar periodo
- **WHEN** el usuario selecciona "Ayer" en el selector de periodo
- **THEN** la ruta cambia a `?periodo=2`, se consulta el endpoint con `periodo=2` y se actualiza el gráfico

#### Scenario: Periodo desconocido
- **WHEN** se accede a `/dashboard/scripts?periodo=9`
- **THEN** la etiqueta del selector muestra "Seleccionar" y se consulta el endpoint con el valor recibido

### Requirement: Perfil de procesamiento de SMS
La ruta `/dashboard/sms` SHALL ofrecer el selector de periodo "Hoy" (1), "Ayer" (2) y "Esta semana" (3) y consultar `GET /dashboard/sms?periodo=<valor>` al montar y al cambiar. SHALL mostrar "smsgw.outbox", "Cantidad de mensajes procesados", gráfico de líneas e indicador "Total:" que lee `promedio`; el backend devuelve `{ data: { labels, datasets }, total }` sin `promedio`, por lo que el indicador queda vacío, y ejecuta `call outbox_profile(<periodo>)` concatenando el valor.

#### Scenario: Ver perfil de SMS del día
- **WHEN** el usuario entra a `/dashboard/sms?periodo=1`
- **THEN** se consulta `GET /dashboard/sms?periodo=1`, se muestra la tarjeta con el gráfico y el indicador "Total:" queda vacío porque la respuesta trae `total` y no `promedio`

#### Scenario: Cambiar periodo de SMS
- **WHEN** el usuario selecciona "Esta semana" en el selector
- **THEN** la ruta cambia a `?periodo=3`, se consulta el endpoint con `periodo=3` y se actualiza el gráfico

#### Scenario: Periodo inválido en SMS
- **WHEN** se accede a `/dashboard/sms?periodo=9`
- **THEN** la etiqueta del selector queda vacía, se consulta el endpoint con el valor recibido y el backend puede fallar por el SQL concatenado

### Requirement: Contrato del backend de tablas vigiladas
`GET /dashboard/database` SHALL devolver `asignacion` (`registros`, `inactivos` con `termina`), `pendiente` (`registros`, `repetidos` desde `repetidos_en_pendiente`) y `profile` (`registros`, `minfecha` mínimo de `ejecutado`) y aceptar `:tabla` para limitar el resultado. `DELETE /dashboard/database/:tabla` SHALL borrar asignaciones terminadas, pendientes con `creado` distinto de hoy (también futuras) o perfiles con `ejecutado` anterior a hace 7 días a las 00:00 y responder HTTP 200 con `{ deleted }` indicando las filas borradas. Los endpoints SHALL responder HTTP 401/403 con JSON `{ message }` si falta sesión o rol `administrador`.

#### Scenario: Limpiar asignaciones terminadas
- **WHEN** se envía `DELETE /dashboard/database/asignacion`
- **THEN** el backend borra las filas de `asignacion` con `termina` no nulo y responde `{ deleted }` con la cantidad borrada

#### Scenario: Limpiar pendientes antiguos
- **WHEN** se envía `DELETE /dashboard/database/pendiente`
- **THEN** el backend borra las filas de `pendiente` cuyo `creado` no es la fecha actual y responde `{ deleted }`

#### Scenario: Limpiar perfiles antiguos
- **WHEN** se envía `DELETE /dashboard/database/profile`
- **THEN** el backend borra los perfiles con `ejecutado` anterior a las 00:00 de hace 7 días y responde `{ deleted }`

### Requirement: Contrato del backend del perfil de scripts
`GET /dashboard/scripts` SHALL filtrar `profile.proceso = 'pendientes'`: `periodo=1` desde las 00:00 de hoy, `2` el día de ayer, `3` desde las 00:00 de hace 7 días sin límite superior, y cualquier otro valor sin filtro. SHALL devolver `promedio` y `maximo` de `tiempo`, `len_rows`, `data.labels` (`%d %H:%M`) y `data.datasets[0].data` con `tiempo` entero.

#### Scenario: Periodo desconocido no filtra
- **WHEN** se consulta `GET /dashboard/scripts?periodo=9`
- **THEN** el backend devuelve todos los registros de `profile` con proceso `pendientes`

#### Scenario: Scripts de ayer
- **WHEN** se consulta `GET /dashboard/scripts?periodo=2`
- **THEN** el backend incluye los registros con `ejecutado` desde las 00:00 de ayer y antes de las 00:00 de hoy
