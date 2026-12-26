# despachador/area-sms Specification

## Purpose

Describe el envío de SMS desde un área del despachador: selección de destinatarios con búsqueda y filtro por grupos, redacción del mensaje y envío individual por destinatario.

## Requirements

### Requirement: Pantalla de SMS del área
La ruta `/despachador/areas/:id/sms` SHALL abrir un diálogo a pantalla completa titulado "SMS" con un campo "Para", un área de texto para el mensaje y acciones de envío. El botón de volver SHALL cerrar el diálogo y navegar de vuelta a `/despachador/areas/:id`. El botón de envío SHALL mostrarse en la cabecera en móvil y en el pie en escritorio.

#### Scenario: Abrir SMS del área
- **WHEN** el usuario pulsa el icono de sobre en la cabecera de un área
- **THEN** se abre el diálogo SMS a pantalla completa asociado a esa área

#### Scenario: Volver al área
- **WHEN** el usuario pulsa el botón de volver en el diálogo SMS
- **THEN** el diálogo se cierra y se navega a `/despachador/areas/:id`

### Requirement: Selección de destinatarios del SMS
Al pulsar el campo "Para" SHALL abrirse un diálogo "Destinatarios" que muestra los destinatarios seleccionados como chips removibles, un buscador por nombre con placeholder "Buscar nombre", un filtro opcional por grupos de intervención y la lista de destinatarios filtrada con los inactivos en rojo. Pulsar un destinatario SHALL agregarlo o quitarlo de la selección. El botón "Listo" SHALL mostrarse únicamente si hay al menos un destinatario seleccionado.

#### Scenario: Agregar destinatario al SMS
- **WHEN** el usuario pulsa un destinatario en el diálogo de destinatarios
- **THEN** el destinatario se agrega como chip en el campo "Para" y se marca como seleccionado

#### Scenario: Quitar destinatario del SMS
- **WHEN** el usuario pulsa la X de un chip o vuelve a pulsar el destinatario
- **THEN** el destinatario se quita de la selección del SMS

#### Scenario: Buscar destinatario por nombre
- **WHEN** el usuario escribe un nombre en "Buscar nombre"
- **THEN** la lista muestra solo los destinatarios cuyo nombre contiene el texto sin distinguir mayúsculas

#### Scenario: Filtrar destinatarios del SMS por grupo
- **WHEN** el usuario selecciona grupos en "Seleccionar grupos"
- **THEN** la lista muestra solo los destinatarios que pertenecen a alguno de los grupos seleccionados

#### Scenario: Sin destinatarios seleccionados
- **WHEN** el diálogo de destinatarios no tiene ninguno seleccionado
- **THEN** el botón "Listo" no se muestra y el diálogo se cierra con el botón de volver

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

### Requirement: Contrato del backend de envío de SMS
`POST /despachador/sms` SHALL aceptar `{ telefono, message }`, reenviar a `api_sms.enviar` con `number`, `text` y remitente fijo `DAR-INFORMA`, y devolver como JSON el texto de respuesta de la API (filas afectadas). El endpoint SHALL NOT exigir decorador de sesión y un fallo de la API externa SHALL propagarse como error HTTP.

#### Scenario: Envío de SMS al backend
- **WHEN** el cliente envía `POST /despachador/sms` con teléfono y mensaje
- **THEN** el backend llama a la API de SMS con `number`, `text` y `sender: 'DAR-INFORMA'` y devuelve su respuesta como cadena JSON

#### Scenario: API de SMS caída
- **WHEN** la API externa de SMS no responde o devuelve error
- **THEN** el backend responde con error HTTP y el interceptor muestra la notificación correspondiente
