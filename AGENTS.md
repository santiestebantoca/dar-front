# Instrucciones del proyecto

## Levantar el backend para pruebas

El frontend apunta por defecto al backend en `https://localhost:8000/dar` (ver `.env`).
Para levantar el backend (web2py con SSL) necesario durante las pruebas, ejecutar desde `D:\proyectos\web2py`:

```powershell
python web2py.py -a a -i "localhost" -p 8000 -c "ssl/server.crt" -k "ssl/server.key"
```

Notas:

- Dejar el proceso corriendo en segundo plano mientras se ejecutan las pruebas.
- El servidor escucha en `localhost` (IPv4 `127.0.0.1`), no en `::1`.
- Comprobación rápida de que está arriba: `curl.exe -sk -o NUL -w "HTTP %{http_code}\n" https://localhost:8000/` debe devolver `HTTP 303`.
