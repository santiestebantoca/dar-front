# Design

## Context

Ver `proposal.md` — Why. El repositorio es una SPA Vue 3 + Vite + Pinia con historial hash (`createWebHashHistory`), axios compartido contra una API web2py en `VITE_API_URL` y componentes Bootstrap locales. No existían especificaciones previas en `openspec/specs/`. La documentación se generó inspeccionando el código fuente del cliente (`src/router`, `src/stores`, `src/views`, `src/components`, `src/use`), los archivos de entorno y el código del backend web2py de la aplicación `dar` en `D:/proyectos/web2py/applications/dar` (`controllers`, `models`, `modules/db`), para contrastar endpoints, validaciones y autorización. No se ejecutó la aplicación ni se dispusieron datos de prueba.

## Goals / Non-Goals

**Goals:**
- Crear una línea base de especificaciones OpenSpec que cubra todos los módulos funcionales existentes.
- Describir el comportamiento observable real, incluidas rutas, flujos de UI, validaciones, mensajes, persistencia local y endpoints consumidos.
- Contrastar los contratos documentados con el código del backend web2py de desarrollo e incorporar las reglas reales de autenticación, autorización, validación y respuesta.
- Dejar registradas en este diseño las inconsistencias, limitaciones y posibles defectos detectados, para que puedan abordarse en cambios futuros independientes.

**Non-Goals:**
- Corregir, refactorizar o mejorar el código de la aplicación ni del backend.
- Definir comportamiento futuro deseado o nuevas funcionalidades.
- Documentar endpoints del backend no consumidos por el cliente (por ejemplo `api.py` o `appadmin.py`) ni componentes de UI genéricos no usados por los módulos funcionales.
- Convertir estas especificaciones en pruebas automatizadas.

## Decisions

1. **Organización por dominio y capacidades cohesivas**
   - Se agruparon las capacidades en `auth/`, `app/`, `admin/`, `buzon/`, `despachador/` y `dashboard/`, siguiendo los límites naturales del router y los módulos de vistas.
   - Alternativa descartada: una única especificación monolítica; dificultaría mantener requisitos y escenarios por módulo.

2. **Especificaciones de comportamiento, no de implementación**
   - Los requisitos describen entradas, flujos, mensajes visibles y contratos HTTP observables. Los nombres de archivos, stores y detalles internos se reservan para este documento y las tareas.
   - Se documentan los endpoints consumidos como contrato externo del cliente con la API.

3. **Documentar el comportamiento actual sin normalizar defectos**
   - Las especificaciones registran lo que el código hace hoy (por ejemplo, que el perfil SMS lee `promedio` para el total, o que un filtro que vacía la lista deshabilita los botones de filtrar/ordenar).
   - Los defectos e inconsistencias se concentran en la sección de riesgos para no presentarlos como comportamiento deseado definitivo y facilitar futuros cambios correctivos.

4. **Cobertura por módulos funcionales**
   - Se excluyeron de capacidades propias componentes de UI genéricos (bootstrap local, `ClampText`, `DateRangePicker`, `MonthPicker`, `FileIcon`) por no formar parte de un flujo funcional documentado; si se reutilizan en cambios futuros podrán especificarse como capacidad de UI compartida.

5. **Formato OpenSpec spec-driven**
   - Cada capacidad nueva incluye `## Purpose` y `## ADDED Requirements` con al menos un escenario `#### Scenario` con `WHEN`/`THEN`.
   - El cambio no se archiva en este workflow; queda listo para revisión y aplicación/archivo posteriores.

6. **Contraste con el backend web2py**
   - Las especificaciones incluyen requisitos de contrato del backend cuando su comportamiento condiciona el flujo observable (login de destinatario, autorización, cierre RA, operaciones TP, listados, dashboard, despacho y SMS).
   - Los detalles de endpoints, procedimientos almacenados y hallazgos se concentran en este documento; no se modificó el backend.

## Contraste con el backend web2py

El backend inspeccionado es la aplicación web2py `dar` en `D:/proyectos/web2py/applications/dar`. Su configuración (`models/db.py`) exige HTTPS (`request.requires_https()`), responde CORS con el `Origin` recibido y credenciales, usa sesiones web2py con expiración de 10 horas, valida usuarios fuera de peticiones locales mediante LDAP (`172.29.30.200`, certificado autofirmado) y devuelve HTTP 403 `Not authorized` cuando falla la autorización en peticiones AJAX. El login de usuario y de destinatario está personalizado en `controllers/auth.py` y no usa `Auth.login` de web2py.

### Contratos verificados por módulo

- **Autenticación (`controllers/auth.py`)**
  - `GET /auth/login`: devuelve `user()` o `null`. Para usuario: `id`, `name`, `username`, `email`, `despachador`, `admin`, `admin_territorial`, `user_groups`, `is_impersonating`, `can_impersonate`. Para destinatario: `id`, `name`, `telefono`, `correo`, `activo`, `clave`, `destinatario: true`.
  - `POST /auth/login`: recibe `{ username, password, destinatario }`. Con `destinatario` verdadero exige `username` y `password` numéricos, busca `destinatario.telefono=username`, valida `password == str(pin)` y membresía en `destinatario_smsgrupo` con `smsgrupo_id == 1`; con `request.is_local` inicia sesión sin validar pin ni membresía en el `smsgrupo` 1. Sin `destinatario` busca `auth_user(username=username)`; con `request.is_local` inicia sesión sin contraseña ni comprobación de `registration_key` y, si no es local, recorre `login_methods` (omitiendo `auth` y usando el LDAP configurado) y exige `registration_key` vacío o nulo. No comprueba `destinatario.activo` ni `clave_reparador`. Devuelve `user()` o `null`.
  - `DELETE /auth/login`: si hay usuario registra evento de logout con origen `auth` o `auth_dest`, ejecuta `auth.logout_bare()` y devuelve `user()`.
  - `POST /auth/impersonate/:id`: si `can_impersonate()` (usuario con `username` y membresía `administrador`) llama `auth.impersonate(id)`; si no, fuerza `'0'`. Devuelve `user()`.
  - `GET /auth/users`: desde el 2026-12-17 exige membresía `administrador`; con `name` devuelve `db.usuario.name.contains(name)` limitado a 10 filas y sin `name` devuelve todos los registros de `db.usuario`.
  - `models/db_callbacks.py`: `check_usuario_area` está registrado en `auth.settings.login_onaccept`, pero el login personalizado llama directamente a `auth.login_user` sin disparar `onaccept`; `auth.impersonate` sí ejecuta `run_login_onaccept`. `destinatario_smsgrupo_delete` ejecuta `terminar_asignaciones_destinatario` si `request.vars.smsgrupo_id == 1`.

- **Auxiliares (`info.py`, `apk.py`)**
  - `GET /info` (sin auth): lista de filas `{ html }`.
  - `GET /apk` (sin auth): `{ link: 'https://10.30.12.8/consultas/Consultas.apk', version: <contenido de /var/www/html/consultas/VERSION>, descargado: 10 }`.

- **Dashboard (`controllers/dashboard.py`; desde el 2026-12-17 `database`, `scripts` y `sms` exigen membresía `administrador`)**
  - `GET /dashboard/database`: devuelve `asignacion` (`registros`, `inactivos` = `termina != None`), `pendiente` (`registros`, `repetidos` desde vista `repetidos_en_pendiente`) y `profile` (`registros`, `minfecha` mínimo de `ejecutado`); `request.args(0)` permite limitar las tablas calculadas.
  - `DELETE /dashboard/database/:tabla`: `asignacion` borra `termina != None`; `pendiente` borra `creado != fecha actual`; `profile` borra `ejecutado < hace 7 días a las 00:00`; devuelve el entero borrado.
  - `GET /dashboard/scripts`: filtra `profile.proceso == 'pendientes'` con `periodo` `1` = hoy, `2` = ayer, `3` = últimos 7 días sin límite superior y otro valor sin filtro; devuelve `promedio`, `maximo`, `len_rows`, `data.labels` (`%d %H:%M`) y `data.datasets[0].data` con `tiempo` entero.
  - `GET /dashboard/sms`: conecta a `smsgw_uri` y ejecuta `call outbox_profile(%s) % vars['periodo']` concatenando el valor; devuelve `{ data: { labels, datasets }, total }` (suma de valores) sin campo `promedio`.

- **Buzón (`controllers/buzon.py`, `buzon_ra.py`, `buzon_tp.py`, `modules/db/buzon.py`)**
  - Todos los endpoints exigen `auth.requires_login()` pero no verifican que la sesión sea de destinatario. `GET /buzon/pending` acepta `atelefono` opcional (por defecto `auth.user.telefono`) y cuenta folios RA e ids TP distintos con `buzon_deshabilitado != True`; `GET /buzon/asignaciones` acepta `destinatario_id` opcional y devuelve `{ ra, tp }` desde las vistas `asignacion_destinatario` y `asignacion_tp_destinatario`; `GET /buzon/claves` devuelve filas crudas de `clave_cierre` interpretadas como `[id, clave, tipo_clave, descripcion]`; `GET /buzon/materiales` devuelve todos los materiales.
  - `GET /buzon_ra/reportes`: módulo `reportes_ra`, filtra `wspendiente_central_despachado.atelefono` (o `atelefono` de `vars`), devuelve `{ data, total }` con 21 columnas y no aplica el filtro `buzon_deshabilitado` (comentado).
  - `POST /buzon_ra/cierre/`: sustituye `clave_reparador` y `caller` por los datos de la sesión, reenvía `folio`, `clave_cierre` y esos campos por POST a `api_ra_reportes.cerrar`, acepta solo `CIERRE TOTAL` o `CIERRE PARCIAL`, convierte respuestas de 40 o más caracteres en `Error no especificado` y errores de conexión en `Error de conexión con la API`, devolviendo `{ accepted, message }`.
  - `GET /buzon_tp/reportes`: módulo `reportes_tp`, filtra por `atelefono` y devuelve `{ data, total }` con 12 columnas sin filtrar `buzon_deshabilitado`.
  - `GET/PUT /buzon_tp/reporte/:id` y `GET /buzon_tp/options/:id`: requieren sesión, llaman a `api_tp.operaciones/{id}/` con SSL sin verificar; GET del reporte devuelve `{}` ante excepción; options extrae `actions.PUT` y devuelve `{}` si no existe; PUT no reenvía el cuerpo recibido y devuelve la respuesta JSON de la API.

- **Despachador (`controllers/despachador.py`, `ra.py`, `tp.py`, `modules/db/despachador.py`)**
  - `/despachador/areas` GET/PUT exige membresía `despachador`; PUT exige que el área esté en `usuario_area` del usuario (403 si no), actualiza `area` y registra el cambio en `area_automatico_log`. `GET /despachador/area_automatico_log/:id` exige membresía `despachador` (corregido el 2026-12-17) y devuelve las 10 filas más recientes de `area_automatico_log_view`. `GET /despachador/grupos` exige membresía `despachador` (corregido el 2026-12-17) y ejecuta `call grupos(auth.user_id)`. `/despachador/destinatarios` GET/PUT exige membresía `despachador`; GET ejecuta `call destinatarios(area, usuario)`; PUT exige que el destinatario pertenezca a un área del usuario. `POST /despachador/sms` exige membresía `despachador` (corregido el 2026-12-17) y reenvía a `api_sms.enviar` con remitente `DAR-INFORMA`.
  - `/ra/*` (`zonas`, `centrales`, `ordenes`, `asignaciones`, `reportes`, `despachado`, `despachado_os`) y `/tp/*` (`zonas`, `asignaciones`, `reportes`, `despachado`) exigen membresía `despachador` (corregido el 2026-12-17). `asignaciones` GET/POST/DELETE invoca procedimientos `asignaciones`/`asignar`/`terminar_asignacion` y `asignaciones_tp`/`asignar_tp`/`terminar_asignacion_tp`; POST devuelve `{ errors: {}, id }` y DELETE `{ updated: 1, errors: {} }`. `reportes` devuelve 29 columnas RA o 15 TP con `{ data, total }`. `despachado` GET agrupa por teléfono usando `days` virtual; PUT marca `buzon_deshabilitado`; POST reenvía los parámetros a la API externa añadiendo `despachador = auth.user.username` (misma lógica en `despachado_os`).

- **Administración (`controllers/admin.py`, `admin_user.py`, `admin_zonas.py`, `admin_destinatario.py`, `modules/db/admin.py`)**
  - `GET /admin/areas_administradas` y `/admin/territorios_administrados` exigen rol administrativo (corregido el 2026-12-17) y seleccionan todo para `administrador` o solo lo asociado a `usuario_area` para `administrador_territorial`; con otro rol la petición se rechaza antes de alcanzar la rama que dejaba `res` sin asignar. `GET /admin/grupos`, `/admin/smsgrupos` y `/admin/authgroup` exigen rol administrativo (corregido el 2026-12-17) y devuelven el catálogo completo.
  - `GET /admin_user/user` exige rol administrativo (corregido el 2026-12-17) y devuelve `{ data, total }` con filas `[id, name, registration_key]`, excluye `id <= 1`, acepta `name`, `no_area`, `area`, `territorio`, `group`, `blocked` y `limit=min,max`, y limita al `administrador_territorial` a usuarios de sus áreas o sin área creados por él. `GET /admin_user/user/:id` exige rol administrativo y añade `name`, `grupos`, `areas`, `deletable`, `created_by` y `modified_by` con nombres. `POST`/`PUT`/`DELETE` exigen rol `administrador` o `administrador_territorial`; `POST` desactiva el validador de `password` y asigna la membresía `despachador` si inserta; `PUT` omite email/usuario sin cambios y valida email con `IS_EMPTY_OR(IS_EMAIL())`; `DELETE` rechaza con HTTP 405 si hay asignaciones referenciadas. Las asociaciones `POST`/`DELETE` de `grupos` y `areas` exigen rol administrativo.
  - `GET /admin_zonas/zonas` exige rol administrativo (corregido el 2026-12-17) y devuelve `{ data, total }` con `[id, nombre, descripcion]`, filtros `nombre`, `descripcion`, `area`, `territorio` y alcance por área para `administrador_territorial`; `GET /:id` exige rol administrativo y enriquece con `area`, `territorio`, `created_by` y `modified_by`. `POST`/`PUT`/`DELETE` exigen rol administrativo y alcance por área.
  - `GET /admin_destinatario/destinatarios` exige rol administrativo (corregido el 2026-12-17) y devuelve `{ data, total }` con `[id, nombre, activo]` y filtros `nombre`, `clave`, `pin`, `telefono`, `no_activo`, `no_area`, `area`, `territorio`, `smsgrupo`, `grupo` y `limit=min,max`, con alcance territorial. `GET /:id` exige rol administrativo y añade `name`, `smsgrupos`, `grupos`, `areas`, `deletable`, `created_by` y `modified_by`. `POST`/`PUT`/`DELETE` exigen rol administrativo; se validan teléfono/pin/clave únicos, `DELETE` rechaza con 405 si la clave está referenciada en `os` o `reparada_ra` y el borrado de un área del destinatario termina sus asignaciones RA/TP activas en esa área. Las mutaciones de `smsgrupos`, `grupos` y `areas` exigen rol administrativo.

## Risks / Trade-offs

Los hallazgos siguientes se derivan de la lectura estática del código del cliente y del backend web2py; no se validaron en ejecución real.

### Transversales y sesión
- **Sin manejo global de 401/403**: `http.server401` no se usa; una sesión expirada en servidor deja el estado cliente autenticado y muestra toasts técnicos por cada petición fallida. Mitigación futura: interceptor que limpie sesión y redirija a login/expired.
- **Logout y login silencian errores**: `.catch(() => {})` en stores impide distinguir fallo de éxito; si `DELETE /auth/login` falla, `authUser` sigue truthy. El logout en `afterEach` no se espera, generando posible carrera con un login inmediato.
- **Autorización por rol solo cosmética en el cliente**: el router solo exige `username` (o `destinatario` en rutas de buzón); no valida `admin`, `admin_territorial`, `despachador`, `can_impersonate`, `activo` ni `clave` en cada navegación, por lo que un usuario puede abrir rutas para las que no tiene rol y recibir 403 del backend. En el backend, las mutaciones de `/admin_*` exigen `administrador` o `administrador_territorial` y `/despachador/areas` y `/despachador/destinatarios` exigen membresía `despachador`; desde el 2026-12-17 también exigen autenticación/rol `/dashboard/*` (`administrador`), catálogos `/admin/*`, GET de `/admin_user`, `/admin_zonas` y `/admin_destinatario`, `/despachador/area_automatico_log`, `/despachador/grupos`, `/despachador/sms`, `/ra/*`, `/tp/*` y `/auth/users` (correcciones en el árbol de trabajo del backend, pendientes de commit y validación). Los endpoints `/buzon*` exigen sesión pero no verifican que sea destinatario y aceptan `atelefono`/`destinatario_id` de terceros.
- **Reglas de login del backend (intencionales, confirmadas el 2026-12-17)**: el login de destinatario exige teléfono y pin numéricos y pertenencia al `smsgrupo` 1; el backend no comprueba `activo` ni `clave_reparador` (la restricción de negocio vive en la navegación del cliente). En peticiones `request.is_local` se omite la contraseña del usuario y la comprobación de `registration_key`, y el pin del destinatario y la pertenencia al `smsgrupo` 1. El login de usuario fuera de local solo acepta LDAP (el bucle de `login_methods` omite el método `auth` propio) y exige `registration_key` vacío. Los intentos fallidos registran usuario y contraseña en texto plano en `auth_event` (defecto de seguridad pendiente).
- **Sesión y expiración**: la sesión web2py expira a las 10 horas (`auth.settings.expiration`) mientras el temporizador de inactividad del cliente es de 15 minutos; no están sincronizados y se considera intencional (capas distintas, sin corrección requerida).
- **Callbacks de login y personificación**: `check_usuario_area` está en `login_onaccept`, pero el login personalizado llama a `auth.login_user` directamente, por lo que no se ejecuta; `auth.impersonate` sí dispara `run_login_onaccept`, y si el usuario resultante (personificado o restaurado) no tiene área el callback borra su registro `auth_user` y cierra sesión. Además `auth.impersonate` de web2py exige el permiso `impersonate` sobre `auth_user`, distinto de `can_impersonate`.
- **Fuga de información en personificación (corregida el 2026-12-17)**: `GET /auth/users` ahora exige membresía `administrador`; sin `name` devuelve todos los usuarios de la vista `usuario`. La vista declarada en `db_views.py` no incluye el campo `area` que la interfaz muestra.
- **Interpolación SQL**: se construyen sentencias con `format`/concatenación de valores de petición en `CLAVE_VALIDATOR` (`clave_reparador`), `outbox_profile(periodo)`, llamadas a procedimientos (`grupos`, `destinatarios`, `asignaciones`, `asignar`, `terminar_asignacion*`) y el callback de `smsgrupo`.
- **Doble notificación en login fallido**: el interceptor muestra `error.message` y el login añade "Credenciales no válidas.".
- **Expiración por inactividad**: solo activa en escritorio (≥768px), considerado intencional; el heartbeat no espera la petición ni verifica su resultado y la advertencia es un backdrop sin texto (defectos menores). Cualquier respuesta 2xx reinicia el temporizador.
- **Contadores globales de carga manuales**: varios `.then(() => loading--)` no tienen `finally` equivalente en error (diálogos de eliminar/bloquear de admin, stores de dashboard/despachador/buzón); el backdrop de `AppLoading` puede quedar bloqueando la interacción.
- **Error de carga de claves en buzón**: `useClaves.get` falla sin marcar `loaded`, por lo que `BuzonIndex` nunca renderiza el `router-view`.
- **`AppInfo` sin `defineModel`/props**: depende de fallthrough al diálogo; `@hidden="back"` referencia una función inexistente y `v-html` inserta HTML del servidor sin sanitizar.
- **Utilidades**: `delUndefined`, `delNull` y `delEmpty` en `src/assets/dar.js` referencian `result` no declarado y son no-op; `useTeleportTarget` deja un `setInterval` sin limpiar si el selector no aparece; `FileIcon` referencia imágenes bajo `src/assets/mime` no presentes en el listado del repositorio.

### Administración
- **Estados vacíos/error ausentes**: grids sin mensaje de vacío; detalles en blanco si falla la carga; `loading` de listados no se usa en plantilla.
- **Desmontaje de detalle**: `AdminUser/AdminZona/AdminDestinatario` no observan cambios de `props.id`; si el componente se reutiliza, queda sin contenido.
- **Wizards**: crean el registro en el paso 1 y lo eliminan silenciosamente al abandonar; el borrado no se espera ni notifica. Las asociaciones se autoguardan comparando solo longitud de arrays, lo que puede producir desincronizaciones o DELETE compensatorios si falla un POST.
- **Selectores con opción única**: tras limpiar filtros, el valor se limpia pero `oneOption` sigue deshabilitando el selector y no vuelve a autoseleccionar.
- **Estado global de áreas**: `admin.env.areas.territorio` es compartido entre vistas y puede filtrar áreas de forma residual en otros formularios; `ZonaNewForm` no resetea territorio al montar.
- **Usuario**: `setData` referencia variable inexistente `res` en una rama defensiva; `UserDel`/`UserBlock` no decrementan `loading` en error; `UserDel` ofrece "Bloquear registro" incluso si ya está bloqueado; textos con erratas ("iniar").
- **Zona**: edición solo permite nombre y descripción (no área/territorio); `ZonaDetails` asume `area` no nula; `ZonasFilter` referencia `form.no_area` inexistente; validación de nombre/área solo en cliente.
- **Destinatario**: campo `name` usado en detalle/borrado frente a `nombre` en listado/edición; confirmación de desmarcar grupo de mensajería depende del id hardcodeado `1`; al cancelar muta el array local sin actualizar claramente el modelo; `:disabled="sending"` en lugar de `:disable` en algunos botones.
- **Backend de administración (auth corregida el 2026-12-17)**: GET de usuarios, zonas, destinatarios y catálogos exige rol administrativo; `admin.py` ya no alcanza la rama con `res` sin asignar porque `Validate.admin` rechaza antes a los roles no administrativos. El alcance territorial de `user_in_scope` y `destinatario_in_scope` suma `q2` sin filtrar el id objetivo (`created_by == auth.user_id`), por lo que cualquier registro creado por el administrador territorial puede habilitar acceso fuera de alcance. `POST /admin_user/user` desactiva la validación de contraseña y no limita el alta del `administrador_territorial` a sus áreas. `DELETE` de zona no valida referencias. `CLAVE_VALIDATOR` usa SQL crudo; el callback de borrado de `smsgrupo` compara `request.vars.smsgrupo_id == 1` (posible cadena contra entero) y depende del cuerpo del DELETE. Algunas respuestas usan la clave `erros` en lugar de `errors`.

### Buzón
- **RA/TP filtros bloqueados al vaciar lista**: Filtrar y Ordenar se deshabilitan con `!store.data.length` (longitud ya filtrada), impidiendo quitar el filtro desde la UI; las opciones de filtro se recalculan con cambios aún no aplicados.
- **Claves**: `widget` devuelve lista vacía si hay 0 o 1 claves y `singleOption` no se usa; sin búsqueda solo muestra historial; `error` del selector nunca se conecta; `ClaveCierreSelect` limpia la selección al teclear.
- **Cierre RA**: `folio` se declara String pero recibe Number; cerrar el modal mientras se envía puede impedir eliminar el reporte de la lista aunque el POST termine OK; error HTTP produce doble notificación.
- **TP listado/orden**: `useFilter.def` no coincide con los campos reales de la UI; `zona` no existe en los datos mapeados por lo que ordenar por Zona no tiene efecto; filtro por Zona/planta en RA usa campos ausentes (`nombpta`, `zona`).
- **TP detalle**: `form.cierre` no se inicializa desde el reporte y `SeleccionarCierre` arranca apagado; `cierreData` está comentado y se referencia en plantilla; el diálogo "API Response" muestra textos literales `form`/`result`; "Enviar" no se deshabilita durante `sending`; error de PUT no manejado (TypeError sobre `res.data`); `estadosValues` reemplaza solo el primer `", "` y falla si un nombre no existe en opciones; `showCierre` considera código vacío como numérico por `!isNaN('')`.
- **Asignaciones del home**: `:user_id` se pasa pero no se declara ni envía; carga única con `watch(..., { once: true })` y spinner indefinido si falla.
- **Persistencia de estado**: filtros, orden y `cerrados` permanecen en memoria durante la sesión SPA; no se refrescan contadores de pendientes en el home.
- **Contrato del backend del buzón**: los listados RA y TP no aplican `buzon_deshabilitado` (filtro comentado) de forma intencional: el silenciado afecta solo a las notificaciones, mientras el contador de pendientes sí lo excluye; el parámetro `atelefono` de `/buzon*` permite consultar otro teléfono con cualquier sesión iniciada, y `/buzon/asignaciones` acepta `destinatario_id` ajeno. `PUT /buzon_tp/reporte/:id` no reenvía el cuerpo del formulario a la API externa (defecto de una funcionalidad en construcción cuyas pruebas están interrumpidas y podría no completarse); `options` y `PUT` no capturan errores de la API; las llamadas a la API TP usan SSL sin verificar. En cierre RA, solo `CIERRE TOTAL`/`CIERRE PARCIAL` se aceptan y respuestas de 40+ caracteres se sustituyen por un mensaje genérico (comportamiento defensivo intencional).

### Despachador
- **Asignaciones huérfanas invisibles**: `AsignacionDestinatario` oculta la fila si el destinatario no está en la lista del área, haciendo inalcanzable el mensaje "Asignación no válida [recomendado eliminar]"; no se pueden ver ni eliminar.
- **Destinatarios al cambiar de área**: `DespachadorAreaIndex` solo carga destinatarios en setup; un cambio de `params.id` sin remontar deja destinatarios del área anterior.
- **Errores tragados y falsos positivos**: varios POST/DELETE devuelven `undefined` en error y los componentes notifican éxito igualmente; en `AsignacionDestinatario.remove` un DELETE fallido provoca TypeError al leer `res.data.updated`; varios stores dejan `loading=true` indefinidamente en fallo.
- **Sin comprobación de duplicados en móvil**: drag & drop sí valida duplicados, diálogos móviles no.
- **Despacho manual RA/TP**: campos de ordenamiento inexistentes (`planta` en RA, `fabricante`/`alarma` en TP); `SearchControl` se rompe con valores que contengan `:`; `processed` de órdenes RA guarda `data.folio` aunque el POST no envía `folio`; `fecha_averia_sigetp.slice` sin guarda de nulos; `BloqueDespachos` recorta fechas con `slice`; selección/estado global persisten entre áreas; `DestinatariosDialog` reinicia filtro de grupos y tiene el filtro comentado.
- **SMS del área**: resultado de envío no evaluado; avisos de éxito/fallo definidos pero no invocados; filtro `grupos` no se limpia al salir; texto con erratas.
- **Árbol de acciones**: nodo "Órdenes de Servicio → Despacho manual" sin `id` (clave `undefined`); clave de `localStorage` del árbol de acciones compartida entre áreas; `bs-btn-caret v-model` sobre computed sin setter.
- **Otros**: peticiones duplicadas en vistas móviles de asignaciones; `console.log` residual en store de reportes RA; `v-for` de tarjetas RA sin `id` usa `key` indefinida; breadcrumb móvil no incluye SMS ni la raíz del área.
- **Backend del despachador (auth corregida el 2026-12-17)**: `/ra/*`, `/tp/*`, `/despachador/grupos`, `/despachador/sms` y `/despachador/area_automatico_log` exigen membresía `despachador`; las consultas y asignaciones siguen aceptando `area_id` o ids arbitrarios dentro de esa membresía, y los POST de despacho manual ya no fallan por falta de `auth.user`. `PUT /despachador/areas/:id` aplica `validate_and_update` sobre todos los campos de `area`, no solo `automatico`. Las llamadas a procedimientos interpolan parámetros en el SQL.

### Dashboard
- **SMS "Total" siempre vacío (defecto del frontend confirmado el 2026-12-17)**: la vista lee `dashboard.sms.data.promedio`, pero el endpoint devuelve `total` (suma de valores) y no `promedio`; debe corregirse la vista para leer `total`.
- **Carga infinita ante error** en Scripts/SMS: el `loading` del store no baja en `.catch`, por lo que `v-if="!loading"` oculta la tarjeta indefinidamente.
- **Borrado sin await**: `DashboardTables.action` lanza `store.remove(table)` y `store.get()` sin esperar el DELETE, pudiendo mostrar conteos obsoletos; sin confirmación ni feedback.
- **Periodo no validado**: `periodo` fuera de 1–3 se envía tal cual; en scripts el backend no filtra y devuelve todo; en sms el backend concatena `periodo` en `call outbox_profile(...)`, con riesgo de error SQL/inyección; etiqueta "Esta semana" corresponde a últimos 7 días en backend; etiqueta de SMS queda vacía con valores inválidos.
- **Seguridad y consistencia (auth corregida el 2026-12-17)**: `/dashboard/*` exige membresía `administrador`; `DELETE /dashboard/database/:tabla` con tabla desconocida deja `res` sin asignar; ruta front sin guardia de rol `admin`; ids de Pinia con errata `dashdoard`; código muerto (`icon` de nav no renderizado, `@click="$emit('hide')"` sin listener, `len_rows`/conteo de borrado ignorados).

## Migration Plan

1. Revisar y aprobar este cambio de documentación.
2. Archivar el cambio con el flujo OpenSpec (`openspec archive documentar-funcionalidad-existente`) para copiar las especificaciones a `openspec/specs/<capability>/spec.md`.
3. No hay despliegue ni migración de datos: el cambio solo afecta a artefactos de documentación en `openspec/changes/`.
4. Abrir cambios OpenSpec independientes, priorizados por riesgo, para corregir las inconsistencias listadas; cada corrección actualizará las capacidades correspondientes mediante deltas `MODIFIED`.

## Resolved Questions (2026-12-17)

### Q1 — Triage de hallazgos

Se clasificaron todos los riesgos de este documento en defectos a corregir (D), comportamiento intencional que queda como requisito (I) y decisiones de negocio pendientes (N). El detalle está en la sección "Triage de hallazgos (2026-12-17)". Las tres decisiones pendientes quedaron confirmadas:

- El backend no valida `activo` ni `clave_reparador`; la restricción de negocio vive en la navegación del cliente.
- La edición de zona limitada a nombre y descripción es intencional.
- La persistencia de filtros y estado en memoria durante la sesión SPA es intencional.

### Q2 — Reglas del backend

Confirmado con el equipo:

- El bypass de credenciales en `request.is_local` es intencional (comodidad de desarrollo local).
- El login de usuario solo por LDAP fuera de local es intencional: LDAP es la fuente de verdad corporativa.
- La exigencia de `smsgrupo_id == 1` para destinatarios es intencional: solo ese tipo de suscriptor usa DAR como buzón de los reportes notificados.
- Los endpoints sin auth/rol eran un defecto, no un diseño. Se corrigieron en el árbol de trabajo del backend el 2026-12-17 (`admin*.py`, `auth.users`, `dashboard.py`, `despachador.py`, `ra.py`, `tp.py`); quedan pendientes de commit y validación.
- La omisión del cuerpo en `PUT /buzon_tp/reporte/:id` es un defecto de una funcionalidad en construcción; las pruebas con el proveedor de la API remota están interrumpidas y es posible que la funcionalidad no se complete.
- `/dashboard/sms` devuelve `total` y no `promedio`: el defecto está en el frontend, que debe leer `total`.
- Los listados RA/TP no excluyen `buzon_deshabilitado` de forma intencional: el silenciado afecta solo a las notificaciones.

### Q3 — Componentes de UI y utilidades

No se crea una capacidad de UI compartida en este cambio. `ClampText`, `DateRangePicker`, `MonthPicker` y `FileIcon` no se usan en ningún flujo funcional; `delUndefined`, `delNull` y `delEmpty` tampoco se usan. Se documentarán como capacidad compartida solo si un cambio futuro las reutiliza.

### Q4 — Validación en ejecución

Queda como validación pendiente aceptada. El entorno de este análisis no tiene backend local ni acceso a la API remota, por lo que no se ejecutaron flujos reales. Cuando haya entorno, se verificará al menos: cierre RA, operaciones TP, personificación, dashboard, despacho manual y listados del buzón.

### Personificación y `check_usuario_area`

Resuelta por inspección del código:

- `auth.impersonate` de web2py exige `has_permission('impersonate', 'auth_user', user_id)` (`gluon/tools.py:4414`), que consulta `auth_permission` (`gluon/authapi.py:855-916`). La membresía `administrador` por sí sola no concede el permiso: se necesita una fila con `name='impersonate'`, `table_name='auth_user'` y `record_id` igual a `0` o al del objetivo para un grupo del usuario de sesión. La aplicación no aprovisiona esas filas; sin coincidencia, `POST /auth/impersonate/:id` responde HTTP 403 `Forbidden` aunque `can_impersonate` sea verdadero.
- `check_usuario_area` está registrado en `auth.settings.login_onaccept` (`models/db_callbacks.py:4-15`). El login personalizado llama a `auth.login_user` y no dispara `login_onaccept`, pero `auth.impersonate` sí ejecuta `run_login_onaccept` al personificar y al restaurar (`gluon/tools.py:4425, 4432`). Si el usuario resultante (el objetivo al personificar o el original al restaurar con `0`) no tiene filas en `usuario_area`, el callback elimina su registro `auth_user` y cierra la sesión. La restauración con `0` no exige el permiso `impersonate` pero sí ejecuta el callback.
- Documentado en `auth/session` y en las especificaciones principales (`openspec/specs/auth/session/spec.md`).

### `request.vars.smsgrupo_id` y callback de smsgrupos

Resuelta por inspección del código:

- El frontend envía `DELETE /admin_destinatario/smsgrupos` mediante `axios.delete(url, { data: params })`, con cuerpo JSON y valores numéricos. web2py parsea cuerpos `application/json` en `parse_post_vars` para cualquier método (`gluon/globals.py:227-253`) y los mezcla con `get_vars` en `request.vars` (`gluon/globals.py:314-323`). Con el frontend actual, `request.vars.smsgrupo_id` es el entero `1` y `request.vars.smsgrupo_id == 1` es verdadero.
- El controlador ejecuta `db(q).delete()`; si borra filas, pydal invoca los callbacks `_after_delete` (`gluon/packages/dal/pydal/objects.py:2725-2732`) y `destinatario_smsgrupo_delete` llama a `terminar_asignaciones_destinatario(request.vars.destinatario_id, auth.user_id)`. Si no se borran filas, el callback no se dispara.
- Limitación documentada: si `smsgrupo_id` llega como texto `"1"`, por formulario o por query, la comparación estricta es falsa y el procedimiento no se invoca; el callback lee `request.vars` sin validar los identificadores antes de interpolarlos en la llamada SQL.
- Documentado en `admin/destinatarios` y en las especificaciones principales (`openspec/specs/admin/destinatarios/spec.md`).

## Triage de hallazgos (2026-12-17)

Leyenda: **D** = defecto a corregir; **I** = comportamiento intencional que queda como requisito; **N** = decisión de negocio pendiente (ninguna queda pendiente tras las confirmaciones del 2026-12-17); **R** = ya resuelto en el árbol de trabajo o documentado. La prioridad (H/M/L) aplica solo a los defectos.

### Transversales y sesión

| Hallazgo | Clasificación |
|---|---|
| Sin manejo global de 401/403; logout/login silencian errores; doble notificación en login fallido | **D (M/L)** |
| Autorización por rol solo cosmética en el cliente | **D (M)** — el backend ya es la autoridad; falta ocultar/guardar rutas |
| Endpoints sin auth/rol y `/auth/users` sin protección | **R** — corregido en el árbol de trabajo del backend el 2026-12-17 |
| Bypass `request.is_local`, login solo LDAP, exigencia de `smsgrupo` 1 | **I** — confirmado |
| Backend no valida `activo` ni `clave_reparador` | **I** — la restricción de negocio vive en la navegación del cliente |
| Credenciales en texto plano en `auth_event` | **D (H)** |
| Sesión de 10 h frente a inactividad de 15 min; expiración solo en escritorio | **I** |
| Heartbeat que no espera respuesta y advertencia sin texto | **D (L)** |
| Interpolación SQL en validadores y procedimientos | **D (H)** |
| Contadores de carga manuales, error de carga de claves, `AppInfo`, utilidades no-op | **D (M/L)** |
| Callbacks de login/personificación y `request.vars.smsgrupo_id` | **R** — ya documentados |

### Administración

| Hallazgo | Clasificación |
|---|---|
| Grids sin estados vacíos/error; detalle no observa `props.id` | **D (L/M)** |
| Wizards que crean y borran silenciosamente; asociaciones autoguardadas por longitud | **D (M/H)** |
| Selectores con opción única y estado global de áreas | **D (M)** |
| Usuario: `setData`, `loading`, `UserDel`, erratas | **D (L/M)** |
| Zona: edición solo de nombre/descripción | **I** — área/territorio no editables por diseño |
| Zona: `ZonaDetails` con área nula, `form.no_area`, validación solo cliente | **D (L/M)** |
| Destinatario: `name`/`nombre`, cancelar mutando el array, `:disabled` | **D (L/M)** |
| Confirmación de desmarcar `smsgrupo` 1 | **I** — coherente con la regla de negocio |
| GET de admin sin auth; `admin.py` con `res` sin asignar | **R** — corregido el 2026-12-17 |
| Alcance territorial con `q2` sin filtrar id; alta sin límite de área; contraseña sin validar; SQL crudo; borrado de zona sin referencias; `erros` | **D (H/M/L)** |

### Buzón

| Hallazgo | Clasificación |
|---|---|
| Filtros bloqueados al vaciar la lista; widget de claves; cierre RA | **D (M)** |
| TP: listado/orden, detalle y asignaciones del home | **D (M/H)** |
| Persistencia de filtros/estado en memoria | **I** |
| Listados RA/TP sin excluir `buzon_deshabilitado` | **I** — solo afecta notificaciones |
| `atelefono`/`destinatario_id` de terceros; SSL sin verificar; errores no capturados | **D (H/M)** |
| `PUT /buzon_tp/reporte/:id` sin cuerpo | **D (M)** — funcionalidad en construcción; puede no construirse |
| Cierre RA: solo `CIERRE TOTAL`/`CIERRE PARCIAL` y mensajes de 40+ caracteres | **I** — comportamiento defensivo/documentado |

### Despachador

| Hallazgo | Clasificación |
|---|---|
| Asignaciones huérfanas; destinatarios al cambiar de área; errores tragados | **D (H/M)** |
| Duplicados en móvil; despacho manual; SMS del área; árbol de acciones; detalles menores | **D (M/L)** |
| Backend `/ra/*`, `/tp/*`, `grupos`, `sms`, `area_automatico_log` sin auth | **R** — corregido el 2026-12-17 |
| `PUT /despachador/areas/:id` actualiza todos los campos; SQL interpolado | **D (M/H)** |

### Dashboard

| Hallazgo | Clasificación |
|---|---|
| SMS "Total" vacío | **D (L)** — corregir el frontend para leer `total` |
| Carga infinita y borrado sin `await` | **D (M)** |
| Periodo no validado y concatenación en `outbox_profile` | **D (H)** |
| Auth de endpoints | **R** — corregido el 2026-12-17 |
| `DELETE` con tabla desconocida, ruta sin guardia admin, ids con errata, código muerto | **D (L/M)** |
