# Spec Delta

## MODIFIED Requirements

### Requirement: Notificaciones y manejo común de errores HTTP
Todas las peticiones SHALL usar la URL base `VITE_API_URL`, credenciales (`withCredentials`), tiempo límite de 120 segundos, cabecera `X-Requested-With: XMLHttpRequest` y parámetros serializados sin corchetes. Las peticiones en curso SHALL contabilizarse globalmente y cada respuesta exitosa SHALL actualizar la última hora de acceso al servidor. Los errores HTTP o de red SHALL rechazar la promesa con un error tipado y notificarse mediante toasts globales localizados, salvo la validación 422 (inline) y el intento fallido de login (inline). Un 401 fuera del login SHALL notificar sesión expirada y redirigir a `auth-login` conservando `next`.

#### Scenario: Error HTTP en cualquier petición
- **WHEN** una petición distinta de login devuelve 403, 404, 5xx o falla la conexión
- **THEN** la promesa se rechaza con un error tipado y se muestra un toast global con el mensaje localizado correspondiente

#### Scenario: Errores repetidos
- **WHEN** varias peticiones fallan con el mismo tipo y mensaje mientras el toast de esa severidad sigue visible
- **THEN** no se apilan notificaciones duplicadas para el mismo error

#### Scenario: Validación rechazada
- **WHEN** una petición devuelve HTTP 422 con `{ errors }`
- **THEN** no se muestra toast global y la promesa se rechaza exponiendo los errores por campo para el formulario

#### Scenario: Sesión expirada
- **WHEN** una petición distinta de `POST /auth/login` devuelve HTTP 401
- **THEN** se rechaza la promesa, se notifica la sesión expirada y se redirige a `auth-login` con `next` igual a la ruta actual

#### Scenario: Intento fallido de login
- **WHEN** `POST /auth/login` devuelve HTTP 401
- **THEN** no se muestra toast global ni se redirige, y el formulario muestra "Credenciales no válidas."

#### Scenario: Respuesta exitosa
- **WHEN** una petición responde 2xx
- **THEN** se actualiza la marca de último acceso al servidor usada por el temporizador de inactividad y se descuenta del contador global de peticiones activas

#### Scenario: Cierre de notificación
- **WHEN** un toast se oculta por tiempo o acción del usuario
- **THEN** se cierra y libera su instancia sin permanecer visible
