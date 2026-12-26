# Spec Delta

## MODIFIED Requirements

### Requirement: Login de usuario y de destinatario
La pantalla `/auth/login` SHALL ofrecer un interruptor "Buzón del destinatario" persistido en `localStorage` bajo `dar_views_auth_login_type`; al activarlo usa los campos Teléfono y Pin, y al desactivarlo Usuario y Contraseña. Al cambiar el interruptor se limpian ambos campos. El envío SHALL validar que ambos campos tengan valor con el mensaje "Valor requerido" y enviar `POST /auth/login` con `{ username, password, destinatario }`.

#### Scenario: Login de usuario válido
- **WHEN** el usuario completa usuario y contraseña y pulsa "Iniciar Sesión" con el interruptor desactivado
- **THEN** se envía `POST /auth/login` con `destinatario: false` y, si la respuesta es un usuario, se navega a `next` o a `/home`

#### Scenario: Login de destinatario válido
- **WHEN** el destinatario completa teléfono y pin con el interruptor activado y el servidor devuelve un usuario con `destinatario` verdadero
- **THEN** se navega a `next` (si no es `/index`) o a la ruta `buzon` según el interruptor activado (el campo `destinatario` de la respuesta solo decide la redirección a `/auth/unauthorized`)

#### Scenario: Campos vacíos
- **WHEN** se pulsa "Iniciar Sesión" con alguno de los campos vacío
- **THEN** se muestra "Valor requerido" en los campos vacíos y no se envía la petición

#### Scenario: Credenciales inválidas
- **WHEN** el servidor rechaza el login o la respuesta no contiene un usuario válido
- **THEN** se muestra la notificación "Credenciales no válidas." y no se navega
