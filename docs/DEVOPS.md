# Documentacion DevOps - FilmStars

## Diagrama de Arquitectura (Bloques)

```mermaid
graph LR
    Dev["GitHub<br/>push main/develop"] --> Actions["GitHub Actions<br/>CI/CD"]
    Actions --> Hub["Docker Hub<br/>filmstars-*:<br/>SHA + latest"]
    Hub --> VM1
    Hub --> VM2
    Hub --> VM3

    subgraph AWS["AWS Cloud - FilmStars"]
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
```

El flujo productivo usa imágenes construidas y publicadas en Docker Hub. Los archivos de despliegue por capa son:

- `docker-compose.cloud.presentation.yml`
- `docker-compose.cloud.business.yml`
- `docker-compose.cloud.data.yml`

## Diagrama de Flujo CI/CD

```mermaid
flowchart TD
    Push["Push a GitHub<br/>(main / develop)"]
    Push --> Test

    Test["Fase 1: Test<br/>- Checkout<br/>- Setup Node 20<br/>- Setup pnpm<br/>- test-services.sh<br/>- Coverage >= 75%<br/>- Upload artifact"]
    Test --> CondBranch{"Solo en push a<br/>main o develop"}

    CondBranch --> BuildPush["Fase 2: Build & Push<br/>- Login Docker Hub<br/>- build-containers.sh<br/>- Push 8 imagenes<br/>- Tags SHA y latest"]
    BuildPush --> CondMain{"Solo en push a<br/>main"}

    CondMain --> DeployVM1["Fase 3: Deploy VM1 - Presentation<br/>- SCP compose<br/>- SSH docker compose pull<br/>- SSH up -d"]
    CondMain --> DeployVM2["Fase 3: Deploy VM2 - Business<br/>- SCP compose<br/>- SSH docker compose pull<br/>- SSH up -d"]
    CondMain --> DeployVM3["Fase 3: Deploy VM3 - Data<br/>- SCP compose<br/>- SCP ddl-cloud<br/>- SSH docker compose pull<br/>- SSH up -d"]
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
- Reporte HTML en `test-reports/test-results.html`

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

## Flujo del Pipeline

### En push a cualquier rama (PR o push):
1. Se ejecutan los tests de todos los servicios
2. Se sube el reporte HTML como artifact

### En push a `main` o `develop`:
1. Se ejecutan los tests
2. Se buildean y suben las imagenes a Docker Hub
3. **(Solo `main`)** Se despliega a las 3 VMs en paralelo

### Orden de deploy recomendado:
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

cloud-envs/
  .env.presentation.example  # Ejemplo .env VM1
  .env.business.example      # Ejemplo .env VM2
  .env.data.example          # Ejemplo .env VM3

docker-compose.local.yml           # Desarrollo local
docker-compose.cloud.presentation.yml  # VM1 - Presentation
docker-compose.cloud.business.yml      # VM2 - Business
docker-compose.cloud.data.yml          # VM3 - Data

ddl-cloud/                             # Scripts DDL para inicializacion de BDs en VM3
  ubicacion-funciones/init.sql
  peliculas-categoria/init.sql
  compra-boletos/init.sql
  seleccion-asientos/init.sql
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
