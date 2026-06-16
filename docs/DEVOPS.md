# Documentacion DevOps - FilmStars

## Diagrama de Arquitectura (Bloques)

```mermaid
graph LR
    Dev["GitHub<br/>push develop/release-*"] --> Actions["GitHub Actions<br/>CI/CD"]
    Actions --> Hub["Docker Hub<br/>filmstars-*:<br/>SHA + latest"]
    Hub --> VM1
    Hub --> VM2
    Hub --> VM3
    Hub --> Local["diego-desktop<br/>(self-hosted runner)"]

    subgraph AWS["AWS Cloud - FilmStars (release-*)"]
        subgraph VM1["VM1 - Presentation :80,3000"]
            Client["Client<br/>(nginx:80)"]
            GW1["api-gateway<br/>(3000)"]
            Client --> GW1
        end

        subgraph VM2["VM2 - Business :50051-50056, 5672, 15672"]
            GW2["api-gateway<br/>(3000)"]
            AuthSvc["auth-service:50052"]
            UbicFunc["ubicacion-func:50051"]
            PelCat["peliculas-cat:50053"]
            CompBol["compra-boletos:50054"]
            SelAsi["seleccion-asientos:50055"]
            AdminSvc["admin-service:50056"]
            RabbitMQ["rabbitmq:5672,15672"]
        end

        subgraph VM3["VM3 - Data :5432-5436"]
            DB1["ubicacion-funciones<br/>db:5432"]
            DB2["peliculas-categoria<br/>db:5433"]
            DB3["auth-db<br/>:5434"]
            DB4["compra-boletos<br/>db:5435"]
            DB5["seleccion-asientos<br/>db:5436"]
        end

        GW1 --> GW2
        GW2 --> AuthSvc
        GW2 --> UbicFunc
        GW2 --> PelCat
        GW2 --> CompBol
        GW2 --> SelAsi
        GW2 --> AdminSvc
        UbicFunc --> DB1
        PelCat --> DB2
        AuthSvc --> DB3
        CompBol --> DB4
        SelAsi --> DB5
    end

    subgraph Staging["Staging - diego-desktop (develop)"]
        LocalCompose["docker-compose.prod.yml<br/>pull-only desde Docker Hub"]
    end
```

El flujo productivo usa imagenes construidas y publicadas en Docker Hub. Los archivos de despliegue por capa son:

- `docker-compose.cloud.presentation.yml` (VM1 - AWS)
- `docker-compose.cloud.business.yml` (VM2 - AWS)
- `docker-compose.cloud.data.yml` (VM3 - AWS)
- `docker-compose.prod.yml` (diego-desktop - staging local)

## Diagrama de Flujo CI/CD

```mermaid
flowchart TD
    Push["Push a GitHub<br/>(develop / release-*)"]
    Push --> Test

    Test["Fase 1: Test<br/>- Checkout<br/>- Setup Node 20<br/>- Setup pnpm<br/>- test-services.sh<br/>- Coverage >= 75%<br/>- Upload artifact"]
    Test --> BuildPush

    BuildPush["Fase 2: Build & Push<br/>- Login Docker Hub<br/>- build-containers.sh<br/>- Push 8 imagenes<br/>- Tags SHA y latest<br/>- Upload build report"]
    BuildPush --> CondBranch{"Que rama?"}

    CondBranch -->|"develop"| DeployLocal["Deploy Local (staging)<br/>- Runner: self-hosted (diego-desktop)<br/>- docker compose pull<br/>- docker compose up -d<br/>- Archivo: docker-compose.prod.yml"]

    CondBranch -->|"release-*"| DeployVM1["Deploy VM1 - Presentation<br/>- SCP compose<br/>- SSH docker compose pull<br/>- SSH up -d"]
    CondBranch -->|"release-*"| DeployVM2["Deploy VM2 - Business<br/>- SCP compose<br/>- SSH docker compose pull<br/>- SSH up -d"]
    CondBranch -->|"release-*"| DeployVM3["Deploy VM3 - Data<br/>- SCP compose<br/>- SCP ddl-cloud<br/>- SSH docker compose pull<br/>- SSH up -d"]
```

## Testing CI/CD

### Script de Tests

El script `scripts/test-services.sh` ejecuta tests unitarios y valida cobertura para los 7 microservicios backend:

- admin-service
- api-gateway
- auth
- compra-boletos-service
- peliculas-categoria-service
- seleccion-asientos
- ubicacion-funciones-service

**Validaciones:**
- >= 75% de servicios deben tener tests (minimo 6 de 7)
- 100% de servicios con tests deben pasar (tests + coverage >= 75%)
- Cada servicio con Jest usa `coverageThreshold` global de 75% en branches, functions, lines y statements.

**Salida:**
- Reporte en consola con tabla de resultados
- Reporte HTML en `test-reports/test-results.html` (generado desde `templates/report.html`)
- Artifact `test-results` subido a GitHub Actions (retencion 30 dias)

### Reportes HTML con Template

Ambos scripts (`test-services.sh` y `build-containers.sh`) generan reportes HTML usando un template generico compartido en `templates/report.html`. El template usa placeholders (`{{PLACEHOLDER}}`) que cada script reemplaza con sus datos especificos:

| Placeholder | Descripcion |
|---|---|
| `{{PIPELINE_TITLE}}` | Titulo del reporte |
| `{{TIMESTAMP}}` | Fecha de generacion |
| `{{SUMMARY_CARDS}}` | Tarjetas de resumen (HTML) |
| `{{TABLE_COLUMNS}}` | Encabezados de tabla |
| `{{TABLE_ROWS}}` | Filas de resultados (HTML) |
| `{{VALIDATION_CLASS}}` | Clase CSS: `pass` o `fail` |
| `{{VALIDATION_STATUS}}` | Texto de validacion final |

Este enfoque permite reutilizar el mismo estilo y estructura para cualquier fase del pipeline (tests, build, deploy) sin duplicar codigo HTML.

**Prerrequisitos:**
- Node.js 18+
- pnpm

**Ejecucion local:**
```bash
./scripts/test-services.sh
```

## Configuracion de GitHub Secrets

Para que el pipeline funcione, configura los siguientes secrets en tu repositorio:

### Paso a paso

1. Ve a tu repositorio en GitHub
2. Click en **Settings** > **Secrets and variables** > **Actions**
3. Click en **New repository secret** para cada uno:

| Secret | Valor | Descripcion |
|--------|-------|-------------|
| `DOCKER_USERNAME` | `tu-usuario-dockerhub` | Usuario de Docker Hub |
| `DOCKER_PASSWORD` | `token-acceso-dockerhub` | Token/contraseña de Docker Hub |
| `VM1_HOST` | `xx.xx.xx.xx` | IP publica de vm1-presentation |
| `VM2_HOST` | `xx.xx.xx.xx` | IP publica de vm2-business |
| `VM3_HOST` | `xx.xx.xx.xx` | IP publica de vm3-data |
| `VM_SSH_KEY` | (contenido de .pem) | Llave privada SSH para las 3 VMs |

### Obtener la llave SSH

```bash
# Si tu archivo se llama filmstars-key.pem
cat filmstars-key.pem
# Copia TODO el contenido incluyendo las lineas BEGIN/END
```

El formato debe ser:
```
-----BEGIN OPENSSH PRIVATE KEY-----
...contenido...
-----END OPENSSH PRIVATE KEY-----
```

### Configuracion de las VMs (AWS EC2)

Cada VM debe tener:
1. **Ubuntu 22.04+** instalado
2. **Docker y Docker Compose v2** instalados
3. **Acceso SSH** con usuario `ubuntu` y la llave configurada
4. **Security Group** con puertos abiertos segun corresponda:

**VM1 - Presentation:**
- Puertos: 22 (SSH), 80 (HTTP), 3000 (API Gateway)

**VM2 - Business:**
- Puertos: 22 (SSH), 50051-50056 (gRPC servicios), 5672 (RabbitMQ), 15672 (RabbitMQ Management)

**VM3 - Data:**
- Puertos: 22 (SSH), 5432-5436 (PostgreSQL)

> **Nota:** Los puertos internos entre VMs deben estar habilitados en los Security Groups para permitir comunicacion entre ellas.

### Inicializacion de Bases de Datos (VM3)

El pipeline CI/CD copia automaticamente los scripts DDL del directorio `ddl-cloud/` a VM3 durante el deploy. Estos scripts se montan como `/docker-entrypoint-initdb.d` en cada contenedor PostgreSQL, lo que significa que se ejecutan automaticamente la **primera vez** que el contenedor se inicia con un volumen de datos vacio.

**Estructura en VM3 despues del deploy:**
```
~/filmstars/
  docker-compose.cloud.data.yml
  ddl-cloud/
    ubicacion-funciones/init.sql
    peliculas-categoria/init.sql
    compra-boletos/init.sql
    seleccion-asientos/init.sql
```

**Bases de datos inicializadas:**

| DB | Puerto | Script DDL |
|---|---|---|
| ubicacion-funciones-db | 5432 | `ddl-cloud/ubicacion-funciones/init.sql` |
| peliculas-categoria-db | 5433 | `ddl-cloud/peliculas-categoria/init.sql` |
| auth-db | 5434 | No requiere (el servicio gestiona su esquema) |
| compra-boletos-db | 5435 | `ddl-cloud/compra-boletos/init.sql` |
| seleccion-asientos-db | 5436 | `ddl-cloud/seleccion-asientos/init.sql` |

> **Importante:** Si necesitas reinicializar una base de datos (por ejemplo, despues de actualizar los scripts DDL), debes detener los contenedores y eliminar sus volumenes de datos:
> ```bash
> docker compose -f docker-compose.cloud.data.yml down -v
> docker compose -f docker-compose.cloud.data.yml up -d
> ```
> Esto eliminara todos los datos existentes y recreara las tablas desde cero.

### Instalacion de Docker en las VMs

Ejecuta en cada VM:

```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2
sudo usermod -aG docker ubuntu
# Cerrar sesion y volver a entrar para aplicar el grupo
```

## Imagenes Docker

El script `scripts/build-containers.sh` genera y sube las siguientes imagenes:

| Imagen | Descripcion |
|--------|-------------|
| `filmstars-client` | Frontend (nginx) |
| `filmstars-api-gateway` | API Gateway (NestJS) |
| `filmstars-admin-service` | Servicio admin (gRPC) |
| `filmstars-auth-service` | Servicio autenticacion (gRPC) |
| `filmstars-ubicacion-funciones-service` | Servicio ubicacion funciones (gRPC) |
| `filmstars-peliculas-categoria-service` | Servicio peliculas/categorias (gRPC) |
| `filmstars-compra-boletos-service` | Servicio compra boletos (gRPC) |
| `filmstars-seleccion-asientos-service` | Servicio seleccion asientos (gRPC) |

Las imagenes se tagean con:
- `SHA del commit` (ej: `abc1234`)
- `latest`

### Reporte de Build

El script `build-containers.sh` genera un reporte HTML en `build-reports/build-results.html` que muestra:
- Estado de cada imagen (PUSHED / FAIL_BUILD / FAIL_PUSH)
- Total de imagenes pusheadas vs fallidas
- Tag del commit
- Badge de validacion final

El script continua procesando todas las imagenes aunque algunas fallen (no usa `set -e`), y reporta los resultados al final. El reporte se sube como artifact `build-results` en GitHub Actions.

## Flujo del Pipeline

### Ramas y comportamientos

| Rama | Test | Build & Push | Deploy | Destino |
|---|---|---|---|---|
| `develop` | Si | Si | `deploy-local` | diego-desktop (self-hosted) |
| `release-V*.*.*` | Si | Si | `deploy-presentation`, `deploy-business`, `deploy-data` | AWS (3 VMs) |
| Otras / PRs | Si | No | No | Solo validacion de tests |

### En push a `develop`:
1. Se ejecutan los tests de todos los servicios
2. Se buildean y suben las imagenes a Docker Hub
3. Se despliega en **diego-desktop** (runner self-hosted) usando `docker-compose.prod.yml`
4. El runner ejecuta `docker compose pull && docker compose up -d` directamente (sin SSH/SCP)

### En push a `release-V*.*.*` (ej: `release-V2.2.0`):
1. Se ejecutan los tests de todos los servicios
2. Se buildean y suben las imagenes a Docker Hub
3. Se despliega a las 3 VMs de AWS en paralelo

### Orden de deploy recomendado (AWS):
1. **VM3 (Data)** primero - las bases de datos deben estar listas
2. **VM2 (Business)** segundo - los servicios necesitan las BDs
3. **VM1 (Presentation)** ultimo - el gateway necesita los servicios

El deploy se ejecuta en paralelo. Para un orden estricto, `deploy-business` debe depender de `deploy-data` y `deploy-presentation` debe depender de `deploy-business`.

## Archivos del Pipeline

```
.github/
  workflows/
    ci-cd.yml              # Workflow principal CI/CD

scripts/
  test-services.sh         # Tests de microservicios
  build-containers.sh      # Build y push a Docker Hub

templates/
  report.html              # Template HTML generico para reportes

cloud-envs/
  .env.presentation.example  # Ejemplo .env VM1
  .env.business.example      # Ejemplo .env VM2
  .env.data.example          # Ejemplo .env VM3

docker-compose.local.yml           # Desarrollo local (con build:)
docker-compose.prod.yml            # Deploy (pull-only, sin build:)
docker-compose.cloud.presentation.yml  # VM1 - Presentation
docker-compose.cloud.business.yml      # VM2 - Business
docker-compose.cloud.data.yml          # VM3 - Data

ddl-cloud/                             # Scripts DDL para inicializacion de BDs en VM3
  ubicacion-funciones/init.sql
  peliculas-categoria/init.sql
  compra-boletos/init.sql
  seleccion-asientos/init.sql

test-reports/                          # Reporte de tests (generado, gitignored)
build-reports/                         # Reporte de build (generado, gitignored)
```

## Variables de Entorno Cloud

### Archivos .env por VM

Los archivos `.env` deben estar en `~/filmstars/` de cada VM antes de hacer deploy.

Ejemplos disponibles en `cloud-envs/`:

### VM1 - Presentation (`~/filmstars/.env`)

```env
# API Gateway
PORT=3000
CORS_ORIGINS=http://VM1_PUBLIC_IP

# Client build
VITE_API_URL=/api

# Business VM (para API Gateway -> servicios backend)
BUSINESS_VM_HOST=10.0.x.x

# Docker
DOCKER_USERNAME=tu-usuario-dockerhub
IMAGE_TAG=latest
```

> **IMPORTANTE:** `CORS_ORIGINS` debe ser la IP publica de VM1 o tu dominio.

### VM2 - Business (`~/filmstars/.env`)

```env
# Data VM (IP privada de VM3)
DATA_VM_HOST=10.0.x.x

# Docker
DOCKER_USERNAME=tu-usuario-dockerhub
IMAGE_TAG=latest

# Database credentials (deben coincidir con VM3)
DB_USER=postgres
DB_PASSWORD=change-me-in-production

# Auth Service
JWT_SECRET=change-me-super-secret-min-32-chars-long

# RabbitMQ
RABBITMQ_USER=guest
RABBITMQ_PASS=guest
```

> **IMPORTANTE:** `JWT_SECRET` debe ser una cadena segura de minimo 32 caracteres.

### VM3 - Data (`~/filmstars/.env`)

```env
# Database credentials (deben coincidir con VM2)
DB_USER=postgres
DB_PASSWORD=change-me-in-production
```

> **IMPORTANTE:** `DB_PASSWORD` debe ser identico al de VM2.

### Variables Criticas Sincronizadas

| Variable | VM2 (Business) | VM3 (Data) |
|----------|----------------|------------|
| `DB_PASSWORD` | Debe coincidir | Debe coincidir |
| `DB_USER` | Debe coincidir | Debe coincidir |

### Configuracion CORS

El API Gateway usa `CORS_ORIGINS` para restringir origenes:

```env
# Desarrollo (abierto)
CORS_ORIGINS=*

# Produccion (restringido a IP/dominio del frontend)
CORS_ORIGINS=http://VM1_PUBLIC_IP,http://tudominio.com
```

El frontend usa URL relativa `/api` para requests, nginx hace proxy al gateway internamente.

## Self-Hosted Runner (Staging Local)

El runner `diego-desktop` funciona como entorno de staging para la rama `develop`. Permite probar despliegues reales en una maquina local antes de llegar a produccion.

### Configuracion del Runner

| Propiedad | Valor |
|---|---|
| Nombre | `diego-desktop` |
| Labels | `self-hosted`, `Linux`, `X64`, `docker`, `develop` |
| Tipo | GitHub Actions self-hosted runner |
| Sistema | Linux (desktop del integrante) |

### Como funciona el deploy local

1. El workflow detecta push a `develop` y asigna el job `deploy-local` al runner `self-hosted`
2. El runner hace checkout del repositorio
3. Hace login a Docker Hub
4. Ejecuta `docker compose -f docker-compose.prod.yml pull` para descargar las imagenes
5. Ejecuta `docker compose -f docker-compose.prod.yml up -d --remove-orphans` para desplegar

### Requisitos del runner

- Docker y Docker Compose v2 instalados
- El runner debe estar registrado como self-hosted en el repositorio
- Acceso a Docker Hub (las imagenes se descargan, no se construyen localmente)

### Archivo de deploy

El deploy local usa `docker-compose.prod.yml` que cumple la restriccion de la practica: **no contiene `build:`**, solo `image:` apuntando a Docker Hub. Esto garantiza el principio de *no builds in production*.

```yaml
# Ejemplo de servicio en docker-compose.prod.yml
api-gateway:
  image: ${DOCKER_USERNAME}/filmstars-api-gateway:${IMAGE_TAG:-latest}
  ports:
    - "3000:3000"
```

### Comandos utiles (staging local)

```bash
# Ver logs
docker compose -f docker-compose.prod.yml logs -f

# Reiniciar servicios
docker compose -f docker-compose.prod.yml restart

# Detener servicios
docker compose -f docker-compose.prod.yml down

# Forzar pull de nuevas imagenes
docker compose -f docker-compose.prod.yml pull
```

## Comandos Utiles

```bash
# Ver logs en una VM
ssh -i filmstars-key.pem ubuntu@<IP>
cd ~/filmstars
docker compose -f docker-compose.cloud.<tier>.yml logs -f

# Reiniciar servicios en una VM
docker compose -f docker-compose.cloud.<tier>.yml restart

# Detener servicios
docker compose -f docker-compose.cloud.<tier>.yml down

# Ver estado
docker compose -f docker-compose.cloud.<tier>.yml ps
```
