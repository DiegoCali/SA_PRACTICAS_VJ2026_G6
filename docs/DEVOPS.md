# Documentacion DevOps - FilmStars

## Diagrama de Arquitectura (Bloques)

```mermaid
graph LR
    Dev["GitHub<br/>push develop/release-*"] --> Actions["GitHub Actions<br/>CI/CD"]

    subgraph Registries
        Hub["Docker Hub<br/>filmstars-*:<br/>develop-SHA"]
        Harbor["Harbor<br/>filmstars/*:<br/>vX.Y.Z"]
    end

    Actions --> Hub
    Actions --> Harbor

    Hub --> Local["diego-desktop<br/>(self-hosted runner)"]

    subgraph K3s["K3s Cluster - AWS EC2 (release-*)"]
        subgraph NS["Namespace: filmstars-prod"]
            Ingress["Traefik Ingress<br/>IP.nip.io + TLS"]
            Client["client:80"]
            GW["api-gateway:3000"]
            AuthSvc["auth-service:3002/50052"]
            AdminSvc["admin-service:3004/50056"]
            UbicFunc["ubicacion-funciones:3001/50051"]
            PelCat["peliculas-categoria:3002/50053"]
            CompBol["compra-boletos:3003/50054"]
            SelAsi["seleccion-asientos:3001/50051"]
            RabbitMQ["rabbitmq:5672/15672"]

            DB1["auth-db:5434"]
            DB2["ubicacion-funciones-db:5432"]
            DB3["peliculas-categoria-db:5433"]
            DB4["compra-boletos-db:5435"]
            DB5["seleccion-asientos-db:5436"]
        end
    end

    Ingress --> Client
    Ingress --> GW
    GW --> AuthSvc
    GW --> UbicFunc
    GW --> PelCat
    GW --> CompBol
    GW --> SelAsi
    GW --> AdminSvc
    UbicFunc --> DB2
    PelCat --> DB3
    AuthSvc --> DB1
    CompBol --> DB4
    SelAsi --> DB5
    CompBol --> RabbitMQ
    SelAsi --> RabbitMQ
    PelCat --> RabbitMQ

    subgraph Staging["Staging - diego-desktop (develop)"]
        LocalCompose["docker-compose.prod.yml<br/>pull-only desde Docker Hub"]
    end
```

## Diagrama de Flujo CI/CD

```mermaid
flowchart TD
    Push["Push a GitHub<br/>(develop / release-*)"]
    Push --> Version

    Version["Job: version<br/>develop → develop-SHA<br/>release-* → vX.Y.Z"]
    Version --> Test

    Test["Job: test (matrix x7)<br/>- pnpm install<br/>- test:cov<br/>- Coverage >= 75%"]
    Test --> TestReport

    TestReport["Job: test-report<br/>- HTML report<br/>- Validar coverage"]
    TestReport --> Build

    Build["Job: build (matrix x8)<br/>develop → Docker Hub<br/>release-* → Harbor<br/>Tag: sin latest"]
    Build --> BuildReport

    BuildReport["Job: build-report<br/>- HTML report"]
    BuildReport --> CondBranch{"Que rama?"}

    CondBranch -->|"develop"| DeployLocal["deploy-local<br/>self-hosted runner<br/>docker compose pull + up"]

    CondBranch -->|"release-*"| DeployK3s["deploy-k3s<br/>- helm upgrade --install<br/>- --wait --atomic<br/>- rollback si falla"]
```

## GitHub Secrets

### Secrets de Registros (externos)

| Secret | Descripcion | Donde se obtiene | Como se genera | Jobs que lo usan |
|--------|-------------|-------------------|----------------|------------------|
| `DOCKER_USERNAME` | Usuario Docker Hub | hub.docker.com | Cuenta Docker Hub | `build` (develop), `deploy-local` |
| `DOCKER_PASSWORD` | Token Docker Hub | hub.docker.com > Account Settings > Security | Generate Access Token (Read/Write) | `build` (develop), `deploy-local` |
| `HARBOR_USERNAME` | Usuario Harbor | Admin de Harbor | Creado por admin Harbor | `build` (release-*), `deploy-k3s` |
| `HARBOR_PASSWORD` | Password Harbor | Admin de Harbor | Creado por admin Harbor | `build` (release-*), `deploy-k3s` |
| `HARBOR_SERVER` | Host Harbor (ej: `harbor.example.com`) | Admin de Harbor | Host base del registry Harbor, sin credenciales | `build` (release-*), `deploy-k3s` |
| `KUBE_CONFIG` | Kubeconfig del cluster K3s | `cat ~/.kube/config` en la EC2 master | Generado al instalar K3s en la EC2 | `deploy-k3s` |

### Secrets de Aplicacion (generados por ti)

Estos valores los defines tu y se inyectan en PostgreSQL, RabbitMQ y los servicios al desplegar:

| Secret | Descripcion | Ejemplo | Jobs que lo usan |
|--------|-------------|---------|------------------|
| `DB_USER` | Usuario para todas las bases de datos PostgreSQL | `filmstars` | `deploy-k3s` |
| `DB_PASSWORD` | Password para las bases de datos PostgreSQL | `<DB_PASSWORD_SEGURA>` | `deploy-k3s` |
| `RABBITMQ_USER` | Usuario para RabbitMQ | `filmstars` | `deploy-k3s` |
| `RABBITMQ_PASSWORD` | Password para RabbitMQ | `<RABBITMQ_PASSWORD_SEGURA>` | `deploy-k3s` |
| `JWT_SECRET` | Secreto para firmar tokens JWT | `<JWT_SECRET_LARGO_ALEATORIO>` | `deploy-k3s` |

> **Nota:** Los secrets de aplicacion pueden ser cualquier valor que tu definas. No son credenciales de servicios externos, sino valores que tu generas y se usan al inicializar PostgreSQL y RabbitMQ.

### Harbor como registry privado

Harbor se usa como registry privado para las imagenes del flujo `release-*`. GitHub Actions construye las imagenes, las publica en el proyecto `filmstars` y luego K3s las descarga durante el despliegue con Helm.

Los datos reales de Harbor se guardan en GitHub Secrets:

```text
HARBOR_SERVER=harbor.example.com
HARBOR_USERNAME=<HARBOR_USER>
HARBOR_PASSWORD=<HARBOR_PASSWORD_O_TOKEN>
```

En Kubernetes, Helm usa estos valores para crear el secret `harbor-credentials` de tipo `.dockerconfigjson`. Ese secret funciona como `imagePullSecret` para que los pods puedan descargar imagenes privadas.

La guia segura de instalacion esta en [guia-harbor.md](./harbor/guia-harbor.md).

### Configurar Secrets en GitHub

1. Ve a tu repositorio en GitHub
2. Click en **Settings** > **Secrets and variables** > **Actions**
3. Click en **New repository secret** para cada uno de los **11 secrets**

**Secrets de Registros (6):**
- `DOCKER_USERNAME`, `DOCKER_PASSWORD`
- `HARBOR_USERNAME`, `HARBOR_PASSWORD`, `HARBOR_SERVER`
- `KUBE_CONFIG`

**Secrets de Aplicacion (5):**
- `DB_USER`, `DB_PASSWORD`
- `RABBITMQ_USER`, `RABBITMQ_PASSWORD`
- `JWT_SECRET`

### Obtener KUBE_CONFIG

```bash
# En la maquina EC2 con K3s master
sudo cat /etc/rancher/k3s/k3s.yaml
# Copia TODO el contenido y pegalo como valor de KUBE_CONFIG en GitHub Secrets
```

## ConfigMaps vs Secrets

### ConfigMaps (configuracion no sensible)

| ConfigMap | Servicio | Variables |
|-----------|----------|-----------|
| `api-gateway-config` | api-gateway | PORT, CORS_ORIGINS, gRPC hosts/ports |
| `auth-service-config` | auth-service | DB_HOST, DB_PORT, DB_NAME, GRPC_PORT, HTTP_PORT |
| `admin-service-config` | admin-service | DB_HOST, DB_PORT, DB_NAME, GRPC_PORT, HTTP_PORT |
| `ubicacion-funciones-config` | ubicacion-funciones | DB_HOST, DB_PORT, DB_NAME, GRPC_PORT, HTTP_PORT |
| `peliculas-categoria-config` | peliculas-categoria | DB_HOST, DB_PORT, DB_NAME, GRPC_PORT, HTTP_PORT, RABBITMQ_HOST |
| `compra-boletos-config` | compra-boletos | DB_HOST, DB_PORT, DB_NAME, GRPC_PORT, HTTP_PORT, RABBITMQ_HOST |
| `seleccion-asientos-config` | seleccion-asientos | DB_HOST, DB_PORT, DB_NAME, GRPC_PORT, HTTP_PORT, RABBITMQ_HOST |

### Secrets (datos sensibles)

| Secret | Contenido | Uso |
|--------|-----------|-----|
| `db-credentials` | DB_USER, DB_PASSWORD | Todos los servicios con DB |
| `jwt-secret` | JWT_SECRET | auth-service, api-gateway |
| `rabbitmq-credentials` | RABBITMQ_USER, RABBITMQ_PASS | peliculas-categoria, compra-boletos, seleccion-asientos |
| `harbor-credentials` | .dockerconfigjson | imagePullSecret para todas las imagenes |

## Versionamiento de Imagenes

| Rama | Tag generado | Ejemplo | Registry |
|------|-------------|---------|----------|
| `develop` | `<full-sha>` | `a1b2c3d4e5f6...` | Docker Hub: `<user>/filmstars-api-gateway:<sha>` |
| `release-V1.0.0` | `v1.0.0` | `v1.0.0` | Harbor: `<server>/filmstars/api-gateway:v1.0.0` |

**PROHIBIDO:** tag `latest`

### Reglas
- El tag semantico se genera SOLO cuando la rama es `release-*`, convertido a minusculas
- El tag se extrae del nombre de rama y se pasa a minusculas: `release-V1.0.0` → `v1.0.0`
- Para develop, se usa directamente el SHA completo del commit (`github.sha`)

## Flujo del Pipeline

### Ramas y comportamientos

| Rama | Test | Build & Push | Deploy | Destino | Registry |
|---|---|---|---|---|---|
| `develop` | Si | Si | `deploy-local` | diego-desktop (self-hosted) | Docker Hub |
| `release-*` | Si | Si | `deploy-k3s` | K3s (AWS EC2) | Harbor |
| Otras / PRs | Si | No | No | Solo validacion | N/A |

### En push a `develop`:
1. Se extrae tag: SHA completo del commit (`github.sha`)
2. Se ejecutan tests de todos los servicios
3. Se buildean imagenes y se suben a Docker Hub
4. Se despliega en **diego-desktop** (self-hosted runner) con `docker-compose.prod.yml`

### En push a `release-*` (ej: `release-V1.0.0`):
1. Se extrae version y se convierte a minusculas: `release-V1.0.0` → `v1.0.0`
2. Se ejecutan tests de todos los servicios
3. Se buildean imagenes y se suben a Harbor (proyecto `filmstars`)
4. Se despliega en K3s via Helm con `--wait --atomic`
5. Si falla: rollback automatico

## Deploy K3s (Kubernetes)

### Estructura de archivos

```
k3s-deploy/
├── Chart.yaml                    # Umbrella chart
├── values.yaml                   # Valores default
├── values-prod.yaml              # Overrides produccion
├── namespaces/
│   └── filmstars-prod.yaml
├── ingress/                      # Traefik Ingress (nip.io + Let's Encrypt)
├── configmaps/                   # Configuracion no sensible
├── secrets/                      # Credenciales sensibles
├── hpa/                          # Horizontal Pod Autoscaler
├── pdb/                          # Pod Disruption Budget
├── deployments/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── admin-service/
│   ├── ubicacion-funciones/
│   ├── peliculas-categoria/
│   ├── compra-boletos/
│   ├── seleccion-asientos/
│   ├── client/
│   ├── postgresql/               # 5 StatefulSets (una DB por servicio)
│   └── rabbitmq/                 # StatefulSet
└── services/
    └── external-services.yaml
```

### Comandos Helm

```bash
# Deploy inicial
helm upgrade --install filmstars ./k3s-deploy/ \
  --namespace filmstars-prod \
  --create-namespace \
  --set global.image.tag="v1.0.0" \
  --set global.harbor.server="https://harbor.example.com" \
  --wait --timeout 300s --atomic

# Upgrade (nueva version)
helm upgrade filmstars ./k3s-deploy/ \
  --namespace filmstars-prod \
  --set global.image.tag="V1.1.0" \
  --wait --timeout 300s --atomic

# Rollback manual global
helm rollback filmstars <revision> --namespace filmstars-prod

# Rollback a revision anterior
helm history filmstars --namespace filmstars-prod
helm rollback filmstars 2 --namespace filmstars-prod

# Rollback por servicio
kubectl rollout undo deployment/filmstars-api-gateway -n filmstars-prod

# Ver estado
kubectl get pods -n filmstars-prod
kubectl get svc -n filmstars-prod
kubectl get ingress -n filmstars-prod
helm history filmstars --namespace filmstars-prod
```

### Rollback automatico

El pipeline incluye `--atomic` en el helm upgrade, lo que garantiza:
- Si cualquier pod entra en CrashLoopBackOff → rollback automatico
- Si readiness probe falla despues del timeout → rollback automatico
- Si health check no pasa → rollback automatico

### Ingress con Traefik + nip.io + Let's Encrypt

El Ingress usa Traefik (incluido por defecto en K3s) con:
- Host: `<IP_PUBLICA>.nip.io` (resolucion DNS automatica)
- TLS: cert-manager con Let's Encrypt (ClusterIssuer: `letsencrypt-prod`)
- Rutas:
  - `/` → client (frontend)
  - `/api` → api-gateway

### Instalar cert-manager en K3s

**Paso 1: Instalar cert-manager**

```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.14.0/cert-manager.yaml
```

**Paso 2: Verificar instalacion**

```bash
kubectl get pods -n cert-manager
```

Debes ver 3 pods corriendo:
```
cert-manager-xxx          1/1  Running
cert-manager-cainjector-xxx  1/1  Running
cert-manager-webhook-xxx    1/1  Running
```

Espera a que todos esten `Running` antes de continuar (puede tardar 1-2 minutos).

**Paso 3: Crear ClusterIssuer para Let's Encrypt**

Edita el email en `k3s-deploy/cert-manager/cluster-issuer.yaml` con tu email real, luego:

```bash
kubectl apply -f k3s-deploy/cert-manager/cluster-issuer.yaml
```

**Paso 4: Verificar ClusterIssuer**

```bash
kubectl get clusterissuer letsencrypt-prod
```

Debe mostrar `READY: True`.

**Paso 5: Verificar que Traefik esta corriendo**

```bash
kubectl get pods -n kube-system | grep traefik
```

### Contenido del ClusterIssuer

Archivo: `k3s-deploy/cert-manager/cluster-issuer.yaml`

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: diegocali123@gmail.com
    privateKeySecretRef:
      name: letsencrypt-prod-account-key
    solvers:
      - http01:
          ingress:
            class: traefik
```

> **IMPORTANTE:** El email configurado es `diegocali123@gmail.com`. Let's Encrypt lo usa para notificaciones de expiracion.

### Obtener la IP publica para nip.io

```bash
kubectl get svc -n kube-system traefik -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
```

La IP se usa en el Ingress como: `52.0.180.142.nip.io`

## Health Checks

Todos los servicios tienen dos endpoints HTTP:

| Endpoint | Tipo | Descripcion |
|----------|------|-------------|
| `GET /health` | Liveness | Verifica que el proceso esta vivo (memory check) |
| `GET /health/ready` | Readiness | Verifica conectividad a dependencias (DB) |

En Kubernetes:
- `readinessProbe` → `GET /health/ready` (period: 5s, initialDelay: 10s)
- `livenessProbe` → `GET /health` (period: 10s, initialDelay: 15s)

### Servicios con HTTP + gRPC (dual transport)

| Servicio | HTTP Port | gRPC Port |
|----------|-----------|-----------|
| api-gateway | 3000 | N/A |
| auth-service | 3002 | 50052 |
| admin-service | 3004 | 50056 |
| ubicacion-funciones | 3001 | 50051 |
| peliculas-categoria | 3002 | 50053 |
| compra-boletos | 3003 | 50054 |
| seleccion-asientos | 3001 | 50051 |

## Testing CI/CD

### Script de Tests

El script `scripts/test-single.sh` ejecuta tests unitarios y valida cobertura para los 7 microservicios backend:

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
- Artifact `test-results` subido a GitHub Actions (retencion 30 dias)

### Ejecucion local

```bash
./scripts/test-single.sh <service-name>
```

## Self-Hosted Runner (Staging Local)

El runner `diego-desktop` funciona como entorno de staging para la rama `develop`.

| Propiedad | Valor |
|---|---|
| Nombre | `diego-desktop` |
| Labels | `self-hosted`, `Linux`, `X64`, `docker`, `develop` |
| Tipo | GitHub Actions self-hosted runner |

### Como funciona el deploy local

1. El workflow detecta push a `develop`
2. El runner hace checkout del repositorio
3. Hace login a Docker Hub
4. Ejecuta `docker compose -f docker-compose.prod.yml pull` con `IMAGE_TAG=develop-<sha>`
5. Ejecuta `docker compose -f docker-compose.prod.yml up -d --remove-orphans`

## Imagenes Docker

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

## Variables de Entorno

### Desarrollo local

Cada servicio tiene su archivo `.env.example` en `src/<service>/.env.example`.
Los archivos `.env` estan excluidos por `.gitignore` (nunca commitear).

### K3s (produccion)

- Configuracion no sensible → ConfigMaps
- Credenciales → Secrets
- Todo se inyecta via `envFrom` en cada Deployment

## Seguridad

### PROHIBIDO

- Hardcodear passwords, API keys, JWT secrets, URLs con credenciales
- Usar tag `latest`
- Commitear archivos `.env`
- Exponer puertos de DB directamente (solo via ClusterIP)

### Practicas obligatorias

- ConfigMaps para config no sensible
- Secrets para datos sensibles
- Requests/Limits en todos los pods
- Probes (readiness + liveness) en todos los servicios
- Ingress como unico punto de entrada (NO NodePort/LoadBalancer directo)
- Namespace obligatorio (`filmstars-prod`)

## Archivos del Pipeline

```
.github/
  workflows/
    ci-cd.yml                       # Workflow CI/CD principal

scripts/
  test-single.sh                    # Tests de microservicios
  build-single.sh                   # Build y push de una imagen
  generate-report.sh                # Generar reportes HTML

templates/
  report.html                       # Template HTML para reportes

k3s-deploy/                         # Helm charts para K3s
  Chart.yaml                        # Umbrella chart
  values.yaml / values-prod.yaml
  ingress/                          # Traefik + TLS
  configmaps/                       # Config no sensible
  secrets/                          # Credenciales
  hpa/                              # Autoscaling
  pdb/                              # Pod Disruption Budgets
  deployments/                      # Subcharts por servicio
  namespaces/                       # Namespace manifests
  services/                         # External services

docker-compose.prod.yml             # Deploy develop (self-hosted)
Dockerfile.client                   # Frontend
src/<service>/Dockerfile            # Backend services
```

## Comandos Utiles

```bash
# Tests locales
./scripts/test-single.sh auth
./scripts/test-single.sh api-gateway

# Build local de una imagen
export DOCKER_USERNAME=tu-usuario
export IMAGE_TAG=develop-test
./scripts/build-single.sh api-gateway src/api-gateway/Dockerfile

# K3s - Ver estado
kubectl get pods -n filmstars-prod
kubectl get svc -n filmstars-prod
kubectl get ingress -n filmstars-prod
kubectl logs -f deployment/filmstars-api-gateway -n filmstars-prod

# K3s - Rollback
helm history filmstars -n filmstars-prod
helm rollback filmstars <rev> -n filmstars-prod
kubectl rollout undo deployment/<name> -n filmstars-prod
```
