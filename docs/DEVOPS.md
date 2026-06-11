# Documentacion DevOps - FilmStars

## Diagrama de Arquitectura (Bloques)

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              AWS Cloud - FilmStars                                   │
│                                                                                     │
│   ┌─────────────────────────┐   ┌─────────────────────────────┐   ┌────────────────┐│
│   │   VM1 - Presentation    │   │     VM2 - Business          │   │  VM3 - Data    ││
│   │                         │   │                             │   │                ││
│   │  ┌───────────────────┐  │   │  ┌───────────────────────┐  │   │ ┌────────────┐││
│   │  │     Client        │  │   │  │   api-gateway (3000)  │  │   │ │ ubicacion  │││
│   │  │    (nginx:80)     │──┼──▶│  │                       │  │   │ │ funciones  │││
│   │  └───────────────────┘  │   │  └───────────┬───────────┘  │   │ │  db:5432   │││
│   │                         │   │              │               │   │ └────────────┘││
│   │  ┌───────────────────┐  │   │  ┌───────────┴───────────┐  │   │ ┌────────────┐││
│   │  │   api-gateway     │  │   │  │  auth-service:50052   │  │   │ │ peliculas  │││
│   │  │     (3000)        │──┼──▶│  │  ubicacion-func:50051 │  │   │ │ categoria  │││
│   │  └───────────────────┘  │   │  │  peliculas-cat:50053  │──┼──▶│ │  db:5433   │││
│   │          :80,3000       │   │  │  compra-boletos:50054 │  │   │ └────────────┘││
│   └─────────────────────────┘   │  │  seleccion-asientos:  │  │   │ ┌────────────┐││
│                                  │  │      50055            │  │   │ │  auth-db   │││
│                                  │  │  admin-service:50056  │  │   │ │   :5434    │││
│                                  │  │  rabbitmq:5672,15672  │  │   │ └────────────┘││
│                                  │  └───────────────────────┘  │   │ ┌────────────┐││
│                                  │          :50051-50056       │   │ │  compra    │││
│                                  └─────────────────────────────┘   │ │  boletos   │││
│                                           :5672,15672              │ │  db:5435   │││
│                                                                    │ └────────────┘││
│                                                                    │ ┌────────────┐││
│                                                                    │ │ seleccion  │││
│                                                                    │ │ asientos   │││
│                                                                    │ │  db:5436   │││
│                                                                    │ └────────────┘││
│                                                                    │   :5432-5436  ││
│                                                                    └────────────────┘│
│                                                                                     │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

## Diagrama de Flujo CI/CD

```
                    ┌──────────────────────┐
                    │   Push a GitHub      │
                    │  (main / develop)    │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │    JOB: Test         │
                    │                      │
                    │  - Checkout          │
                    │  - Setup Node 20     │
                    │  - Setup pnpm        │
                    │  - test-services.sh  │
                    │  - Upload artifact   │
                    │    (test-results)    │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Solo en push a      │
                    │  main o develop      │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  JOB: Build & Push   │
                    │                      │
                    │  - Login Docker Hub  │
                    │  - build-containers  │
                    │    .sh               │
                    │  - Push 8 imagenes   │
                    │    con tag SHA       │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼───────────┐
                    │  Solo en push a      │
                    │       main           │
                    └──────────┬───────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
   ┌──────────▼──────┐ ┌──────▼────────┐ ┌─────▼───────────┐
   │ Deploy VM1      │ │ Deploy VM2    │ │ Deploy VM3      │
   │ (Presentation)  │ │ (Business)    │ │ (Data)          │
   │                 │ │               │ │                 │
   │ - SCP compose   │ │ - SCP compose │ │ - SCP compose   │
   │ - SSH pull      │ │ - SSH pull    │ │ - SSH pull      │
   │ - SSH up -d     │ │ - SSH up -d   │ │ - SSH up -d     │
   └─────────────────┘ └───────────────┘ └─────────────────┘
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

> Actualmente el deploy es en paralelo. Si necesitas orden estricto, modifica el workflow para que `deploy-business` dependa de `deploy-data` y `deploy-presentation` dependa de `deploy-business`.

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
