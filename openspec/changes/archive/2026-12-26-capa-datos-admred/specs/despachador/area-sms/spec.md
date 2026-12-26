# Spec Delta

## MODIFIED Requirements

### Requirement: Envío de SMS
El envío SHALL permanecer deshabilitado mientras no haya al menos un destinatario seleccionado y un mensaje no vacío. Al enviar SHALL realizar un `POST /despachador/sms` por cada destinatario con `{ telefono, message }` y mostrar el indicador global de carga. Al completarse las peticiones SHALL cerrar el diálogo y limpiar destinatarios y mensaje; SHALL NOT mostrar mensajes de éxito ni de fallo específicos del envío.

#### Scenario: Envío válido
- **WHEN** el usuario selecciona al menos un destinatario, escribe un mensaje y pulsa enviar
- **THEN** se envía un `POST /despachador/sms` por destinatario con su teléfono y el mensaje, se cierra el diálogo y se limpian los campos

#### Scenario: Envío deshabilitado sin mensaje
- **WHEN** hay destinatarios seleccionados pero el mensaje está vacío
- **THEN** la acción de envío está deshabilitada y no se envía ninguna petición

#### Scenario: Envío deshabilitado sin destinatarios
- **WHEN** hay mensaje escrito pero no hay destinatarios seleccionados
- **THEN** la acción de envío está deshabilitada y no se envía ninguna petición

#### Scenario: Filtro de grupos persistente
- **WHEN** el usuario filtra por grupos en SMS y luego vuelve a la vista del Área
- **THEN** el filtro de grupos de destinatarios compartido por las vistas del despachador conserva el valor seleccionado
