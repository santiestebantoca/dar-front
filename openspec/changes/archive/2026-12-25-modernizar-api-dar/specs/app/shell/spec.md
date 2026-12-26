# Spec Delta

## MODIFIED Requirements

### Requirement: Contrato HTTP y endpoints auxiliares del backend
El backend web2py SHALL exigir HTTPS, responder CORS reflejando el `Origin` recibido con `Access-Control-Allow-Credentials: true`, y permitir GET, POST, PUT, DELETE y OPTIONS. Los endpoints consumidos por el frontend SHALL devolver JSON consistente: las listas como `{ data, meta }` con filas como objetos con nombre; los errores como `{ message }` con estado HTTP 401 sin sesión, 403 sin permiso, 404 no encontrado o 405 regla de integridad; y las validaciones como HTTP 422 con `{ errors }`. `controllers/api.py` SHALL permanecer sin cambios para Malagón. `GET /apk` SHALL devolver `{ link, version, descargado }` y `GET /info` SHALL devolver `{ data, meta: { total } }` con filas como objetos que incluyen `html`.

#### Scenario: Petición AJAX sin autorización
- **WHEN** una petición con `X-Requested-With: XMLHttpRequest` alcanza un endpoint que exige sesión sin tenerla
- **THEN** el backend responde HTTP 401 con JSON `{ message }` y el frontend muestra una notificación de error o redirige según corresponda

#### Scenario: Validación rechazada por el backend
- **WHEN** una petición de alta o edición contiene datos inválidos
- **THEN** el backend responde HTTP 422 con JSON `{ errors: { campo: [mensajes] } }`

#### Scenario: Contrato de listados
- **WHEN** un endpoint de listado modernizado devuelve filas
- **THEN** la respuesta es `{ data: [objetos con nombre], meta: { total } }` más los campos de paginación cuando se solicita página y límite

#### Scenario: Origen cruzado
- **WHEN** el navegador envía una petición desde el origen configurado del cliente
- **THEN** la respuesta incluye ese origen en `Access-Control-Allow-Origin` y permite credenciales
