# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) and disable Vetur.

## Levantar el backend para pruebas

El frontend apunta por defecto al backend en `https://localhost:8000/dar` (ver `.env`).
Para levantar el backend (web2py con SSL) necesario durante las pruebas, ejecutar desde `D:\proyectos\web2py`:

```powershell
python web2py.py -a a -i "localhost" -p 8000 -c "ssl/server.crt" -k "ssl/server.key"
```

Notas:

- El servidor escucha en `localhost` (IPv4 `127.0.0.1`), no en `::1`.
- Comprobación rápida de que está arriba: `curl.exe -sk -o NUL -w "HTTP %{http_code}\n" https://localhost:8000/` debe devolver `HTTP 303`.
- Dejar el proceso corriendo en segundo plano mientras se ejecutan las pruebas.
