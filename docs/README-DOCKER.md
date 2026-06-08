# Documentacion de pasos Docker Compose

Este documento explica como levantar el entorno del proyecto FilmStars usando Docker Compose, incluyendo los servicios backend, bases de datos, RabbitMQ y el frontend.

## Requisitos previos

Antes de iniciar, verificar que la maquina tenga instalado:

- Docker Desktop.
- Docker Compose, incluido en Docker Desktop.
- Node.js y npm para ejecutar el frontend.
- Git Bash, PowerShell o una terminal compatible.

Para validar la instalacion:

```bash
docker --version
docker compose version
node --version
npm --version
```

## Ubicacion del proyecto

Todos los comandos deben ejecutarse desde la raiz del repositorio:

```bash
SA_PRACTICAS_VJ2026_G6
```

En PowerShell:

```powershell
cd "SA_PRACTICAS_VJ2026_G6"
```

## Servicios y modulos del entorno

El archivo principal para desarrollo local es `docker-compose.local.yml`.

Este archivo levanta los siguientes servicios backend e infraestructura:

| Servicio | Descripcion | Puerto local | Estado |
|---|---|---|---|
| `api-gateway` | Punto de entrada HTTP del sistema; consume los microservicios por gRPC | `3000` | Incluido en Docker Compose |
| `ubicacion-funciones-service` | Servicio gRPC de ubicaciones, cines y funciones | `50051` | Incluido en Docker Compose |
| `peliculas-categoria-service` | Servicio gRPC de peliculas por categoria | `50053` | Incluido en Docker Compose |
| `auth-service` | Servicio gRPC de autenticacion y sesion | `50052` | Incluido en Docker Compose |
| `ubicacion-funciones-db` | Base de datos PostgreSQL de ubicacion y funciones | `5433` | Incluido en Docker Compose |
| `peliculas-categoria-db` | Base de datos PostgreSQL de peliculas y categorias | `5435` | Incluido en Docker Compose |
| `auth-db` | Base de datos PostgreSQL de autenticacion | `5434` | Incluido en Docker Compose |
| `rabbitmq` | Cola de mensajes usada por los servicios | `5672`, `15672` | Incluido en Docker Compose |
| `client` | Frontend de la plataforma FilmStars | `5173` | Ejecutado por separado con npm |
| `seleccion-asientos-service` | Modulo para seleccion, bloqueo y confirmacion de asientos mediante gRPC | `50054` | Servicio gRPC del entorno |
| `compra-boletos-service` | Modulo para compra, pago, cancelacion y emision de boletos mediante gRPC | `50055` | Servicio gRPC del entorno |
| `core` | Documentacion central de requisitos RF/RNF y descomposicion del sistema | No aplica | Documentado en `docs/core` |
| `diagramas` | Vistas arquitectonicas generales del sistema | No aplica | Documentado en `docs/diagramas` |

La comunicacion entre `api-gateway` y los microservicios se realiza por gRPC. El unico puerto HTTP de entrada para consumir el backend desde el cliente es `3000`, correspondiente al API Gateway.

Los modulos `seleccion-asientos-service` y `compra-boletos-service` forman parte del flujo funcional y se comunican por gRPC con el API Gateway y los demas microservicios segun corresponda.

## Preparar variables de entorno

Los servicios backend usan archivos `.env`. El repositorio incluye archivos `.env.example`, por lo que deben copiarse antes de levantar Docker Compose. Todos los comandos se ejecutan en Linux/Bash:

```bash
cp src/api-gateway/.env.example src/api-gateway/.env
cp src/auth/.env.example src/auth/.env
cp src/ubicacion-funciones-service/.env.example src/ubicacion-funciones-service/.env
cp src/peliculas-categoria-service/.env.example src/peliculas-categoria-service/.env
```

Los valores por defecto de los `.env.example` ya estan preparados para ejecutarse dentro de Docker Compose, usando los nombres de servicio como hosts internos.

## Levantar backend e infraestructura con Docker Compose

Desde la raiz del repositorio ejecutar:

```bash
docker compose -f docker-compose.local.yml up --build
```

Este comando construye las imagenes de los microservicios y levanta los contenedores necesarios.

Para ejecutar el entorno en segundo plano:

```bash
docker compose -f docker-compose.local.yml up --build -d
```

Para revisar el estado de los contenedores:

```bash
docker compose -f docker-compose.local.yml ps
```

Para ver logs en tiempo real:

```bash
docker compose -f docker-compose.local.yml logs -f
```

Para ver logs de un servicio especifico:

```bash
docker compose -f docker-compose.local.yml logs -f api-gateway
```

## Levantar frontend

El frontend se encuentra en `src/client`. Actualmente no esta incluido como servicio dentro de los archivos `docker-compose.local.yml` o `docker-compose.cloud.yml`, por lo que se ejecuta por separado con npm.

En otra terminal, desde la raiz del repositorio:

```bash
cd src/client
npm install
npm run dev
```

El frontend se comunica con el API Gateway en:

```text
http://localhost:3000
```

Por defecto, Vite muestra en consola la URL local del frontend, normalmente:

```text
http://localhost:5173
```



Credenciales de RabbitMQ:

```text
usuario: guest
password: guest
```

## Detener el entorno

Para detener los contenedores sin eliminar volumenes:

```bash
docker compose -f docker-compose.local.yml down
```

Para detener y eliminar volumenes de datos locales:

```bash
docker compose -f docker-compose.local.yml down -v
```

Usar `down -v` solo cuando se necesite reiniciar las bases de datos desde cero.

## Reconstruir despues de cambios

Si se modifican dependencias, Dockerfiles o configuracion de servicios, reconstruir con:

```bash
docker compose -f docker-compose.local.yml up --build
```

Si Docker mantiene cache y se requiere una reconstruccion limpia:

```bash
docker compose -f docker-compose.local.yml build --no-cache
docker compose -f docker-compose.local.yml up
```

## Entorno cloud

El archivo `docker-compose.cloud.yml` esta orientado a despliegue o ejecucion persistente. A diferencia del archivo local, define volumenes persistentes para las bases de datos y usa `restart: unless-stopped` en los servicios.

Para levantarlo:

```bash
docker compose -f docker-compose.cloud.yml up --build -d
```

Para detenerlo:

```bash
docker compose -f docker-compose.cloud.yml down
```

## Problemas comunes

### Docker no esta iniciado

Si aparece un error de conexion con Docker, abrir Docker Desktop y esperar a que termine de iniciar.

### Puerto ocupado

Si algun puerto ya esta en uso, detener el proceso que lo ocupa o cambiar el puerto expuesto en `docker-compose.local.yml`.

Puertos usados por el entorno local:

- `3000` para el API Gateway HTTP.
- `50051`, `50052`, `50053`, `50054`, `50055` para servicios gRPC.
- `5433`, `5434`, `5435` para PostgreSQL.
- `5672`, `15672` para RabbitMQ.

### Falta un archivo .env

Si Docker muestra un error indicando que no encuentra un archivo `.env`, copiar nuevamente los archivos `.env.example` como se indica en la seccion de preparacion.

### Base de datos con datos anteriores

Si se necesita reiniciar las bases de datos locales, ejecutar:

```bash
docker compose -f docker-compose.local.yml down -v
docker compose -f docker-compose.local.yml up --build
```

## Flujo recomendado de ejecucion local

A continuacion se detalla paso a paso como levantar el entorno completo por primera vez.

### Paso 1 — Abrir Docker Desktop

Asegurarse de que Docker Desktop este en ejecucion antes de continuar. Buscar "Docker Desktop" en el menu de inicio y abrirlo. Esperar a que el icono de la bandeja del sistema muestre el estado "Running" (generalmente toma unos segundos).

Si Docker Desktop no esta abierto, los comandos de Docker Compose fallaran con un error de conexion.

### Paso 2 — Entrar a la raiz del proyecto

Abrir una terminal (Git Bash, PowerShell o WSL) y moverse a la raiz del repositorio:

```bash
cd "C:\Users\melga\OneDrive\Desktop\SA\SA_PRACTICAS_VJ2026_G6"
```

Verificar que se esta en el lugar correcto listando el contenido:

```bash
ls
```

Deberian aparecer los archivos `docker-compose.local.yml`, `docker-compose.cloud.yml` y la carpeta `src/`.

### Paso 3 — Copiar los archivos `.env.example` a `.env`

Los microservicios necesitan un archivo `.env` con las variables de conexion. El repositorio incluye archivos de ejemplo listos para usar con Docker Compose.

Ejecutar:

```bash
cp src/api-gateway/.env.example      src/api-gateway/.env
cp src/auth/.env.example             src/auth/.env
cp src/ubicacion-funciones-service/.env.example src/ubicacion-funciones-service/.env
cp src/peliculas-categoria-service/.env.example src/peliculas-categoria-service/.env
```

Revisar que los archivos se hayan creado correctamente:

```bash
ls src/*/.env
```

Si algun `.env` ya existia, se sobrescribe sin problemas porque los valores por defecto ya funcionan dentro del entorno de Docker.

### Paso 4 — Levantar backend e infraestructura con Docker Compose

Estando en la raiz del proyecto, ejecutar:

```bash
docker compose -f docker-compose.local.yml up --build
```

**Que hace este comando:**
- `-f docker-compose.local.yml` — indica que archivo de compose usar (el de desarrollo local).
- `--build` — reconstruye las imagenes de los servicios antes de iniciarlos, asegurando que los cambios en el codigo se reflejen.
- Sin `-d` — la terminal queda en primer plano mostrando los logs de todos los contenedores.

**Que esperar:** Docker descargara las imagenes de PostgreSQL y RabbitMQ (solo la primera vez), compilara los microservicios Node.js y los iniciara. La primera ejecucion puede tardar varios minutos dependiendo de la conexion a internet y del rendimiento del equipo.

Para verificar que todo esta corriendo, abrir otra terminal y ejecutar:

```bash
docker compose -f docker-compose.local.yml ps
```

Todos los servicios deberian aparecer con estado "Up" o "running".

Para salir del modo de logs sin detener los contenedores, presionar `Ctrl + C`. Para ejecutar en segundo plano desde el inicio, usar:

```bash
docker compose -f docker-compose.local.yml up --build -d
```

### Paso 5 — Abrir otra terminal y ejecutar el frontend

El frontend no esta dentro de Docker Compose, por lo que se ejecuta por separado con Node.js.

En una **nueva terminal** (sin cerrar la de Docker Compose), entrar a la carpeta del frontend:

```bash
cd "C:\Users\melga\OneDrive\Desktop\SA\SA_PRACTICAS_VJ2026_G6\src\client"
```

Instalar las dependencias (solo la primera vez o cuando se actualice `package.json`):

```bash
npm install
```

Iniciar el servidor de desarrollo de Vite:

```bash
npm run dev
```

**Que esperar:** Vite iniciara un servidor de desarrollo y mostrara en consola la URL local, normalmente:

```text
http://localhost:5173
```

Mantener esta terminal abierta mientras se use el frontend. Vite recargara automaticamente la pagina ante cualquier cambio en el codigo del frontend.

### Paso 6 — Ingresar al frontend

Abrir un navegador web (Chrome, Edge, Firefox) e ir a:

```text
http://localhost:5173
```

Deberia cargarse la interfaz de FilmStars. Si la pagina no carga, verificar que:
- Vite se haya iniciado sin errores (revisar la terminal del paso 5).
- El puerto `5173` no este ocupado por otro programa.

### Paso 7 — Consumir el backend mediante el API Gateway

El frontend ya se comunica con el backend automaticamente a traves del API Gateway en `http://localhost:3000`. No es necesario hacer nada adicional.

Si se desea probar el backend directamente (por ejemplo con `curl`, Postman o Insomnia), apuntar las peticiones a:

```text
http://localhost:3000
```

El API Gateway recibe las peticiones HTTP del cliente y las traduce a llamadas gRPC hacia los microservicios correspondientes.

### Resumen de terminales necesarias

| Terminal | Proposito | Comando principal |
|---|---|---|
| Terminal 1 | Docker Compose (backend) | `docker compose -f docker-compose.local.yml up` |
| Terminal 2 | Frontend Vite | `cd src/client && npm run dev` |

Ambas terminales deben mantenerse abiertas mientras se trabaja en el proyecto.
