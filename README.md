# OviedoTenis

Aplicacion web para gestionar una liga de tenis con frontend React/Vite, backend Spring Boot y base de datos MySQL.

## Ejecutar con Docker

Requisito: tener Docker Desktop abierto.

Desde la carpeta del proyecto:

```bash
docker compose up --build
```

Cuando termine de arrancar, abrir:

```txt
http://localhost:5173
```

Servicios:

- Frontend: `http://localhost:5173`
- Backend/API: `http://localhost:8081/api`
- Swagger: `http://localhost:8081/swagger-ui/index.html`
- MySQL opcional para Workbench: `localhost:3307`

Credenciales de base de datos usadas por Docker:

```txt
Base de datos: oviedotenis
Usuario: admin_tenis
Password: tenis_pass
Root password: root123
```

Credenciales de administrador de la aplicacion:

```txt
Email: admin@oviedotenis.com
Password: admin123
```

Para parar los contenedores:

```bash
docker compose down
```

Para borrar tambien los datos de MySQL y empezar desde cero:

```bash
docker compose down -v
```

## Ejecucion local sin Docker

Frontend:

```bash
npm install
npm run dev
```

Backend:

```bash
cd backend
mvn spring-boot:run
```

En ejecucion local, el backend espera MySQL en `localhost:3306` con la base de datos `oviedotenis`.
