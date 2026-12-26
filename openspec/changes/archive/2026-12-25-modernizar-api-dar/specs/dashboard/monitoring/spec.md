# Spec Delta

## MODIFIED Requirements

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
