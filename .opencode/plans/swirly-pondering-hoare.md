# Plan: CI/CD Dual + K3s Deployment para FilmStars

## Context

El proyecto FilmStars tiene un pipeline CI/CD funcional solo para `develop` → self-hosted runner. Se necesita agregar despliegue a produccion en K3s (AWS) para ramas `release-*`, con Harbor como registry, health checks, Helm charts, y estrategia de rollback. Ademas, hay problemas de seguridad y health checks que deben resolverse como pre-requisito.

## Decisiones confirmadas

| Decision | Valor |
|----------|-------|
| Secrets disponibles | `DOCKER_USERNAME`, `DOCKER_PASSWORD`, `HARBOR_USERNAME`, `HARBOR_PASSWORD`, `HARBOR_SERVER`, `KUBE_CONFIG` |
| Ramas del pipeline | Solo `develop` y `release-*` |
| Registries | develop → Docker Hub, release-* → Harbor (proyecto: `filmstars`) |
| Namespace K3s | `filmstars-prod` |
| DBs en K3s | StatefulSets con PVC |
| RabbitMQ en K3s | StatefulSet con PVC |
| Ingress | IP publica + nip.io + cert-manager (Let's Encrypt) |
| Backups | No requeridos |
| Deploy develop | Self-hosted runner, docker compose (flujo actual) |
| Tag versioning develop | `develop-<short-sha>` |
| Tag versioning release | Version extraida de rama (ej: `release-V1.0.0` → `V1.0.0`) |
| PROHIBIDO | tag `latest` |

---

## Fase 1: Pre-requisitos de codigo

### 1.1 Security fixes

**`.gitignore`** — Agregar patron para .env anidados:
```
**/.env
**/.env.local
```

**Eliminar fallbacks inseguros** — En cada archivo, reemplazar valores default peligrosos por throw:
- `src/auth/src/app.module.ts:16` — `DB_PASSWORD ?? 'password'` → throw si no existe
- `src/auth/src/auth/auth.module.ts:16` — `JWT_SECRET ?? 'SECRET'` → throw si no existe
- `src/auth/src/auth/strategies/jwt.strategy.ts:12` — `JWT_SECRET ?? 'SECRET'` → throw si no existe
- `src/admin-service/src/app.module.ts:13` — `DB_PASSWORD ?? 'password'` → throw
- `src/ubicacion-funciones-service/src/app.module.ts:20` — `DB_PASSWORD ?? 'password'` → throw
- `src/peliculas-categoria-service/src/app.module.ts:15` — `DB_PASSWORD ?? 'password'` → throw
- `src/compra-boletos-service/src/app.module.ts:24` — `config.get('DB_PASSWORD', 'password')` → throw
- `src/seleccion-asientos/src/app.module.ts:20` — `config.get('DB_PASSWORD', 'postgres')` → throw

**`synchronize: true`** en `src/auth/src/app.module.ts:19` → cambiar a `false`

### 1.2 Health checks (@nestjs/terminus)

**Servicios que ya tienen HTTP** (solo agregar HealthController):
- `api-gateway` — HTTP :3000
- `ubicacion-funciones-service` — HTTP :3001 + gRPC :50051
- `peliculas-categoria-service` — HTTP :3002 + gRPC :50053 + RMQ
- `seleccion-asientos` — HTTP :3001 + gRPC :50051

**Servicios que necesitan refactor para HTTP:**
- `auth` — Cambiar `createMicroservice` → `NestFactory.create` + `connectMicroservice(gRPC)` para dual transport
- `admin-service` — Mismo patron que auth
- `compra-boletos-service` — Agregar `app.listen()` (tiene HTTP+gRPC pero no escucha HTTP)

**Endpoints por servicio:**
- `GET /health` → liveness
- `GET /ready` → readiness (DB check, etc.)

**Dependencias a instalar en cada servicio:**
```
@nestjs/terminus
@nestjs/axios
```

### 1.3 Dockerfile fixes

| Fix | Servicios afectados |
|-----|---------------------|
| Agregar `HEALTHCHECK` instruction | Todos los 7 backend |
| `node:22-alpine` → `node:20-alpine` | `compra-boletos-service` |
| `npm install` → `npm ci` | Todos excepto seleccion-asientos |
| Eliminar tag `latest` | `scripts/build-single.sh` |

### 1.4 docker-compose.prod.yml fix

- Cambiar `${IMAGE_TAG:-latest}` → `${IMAGE_TAG}` (sin default a latest)
- Actualizar workflow develop para pasar `IMAGE_TAG=develop-<short-sha>`

---

## Fase 2: Estructura K3s Helm Charts

### Directorio `k3s-deploy/`

```
k3s-deploy/
├── Chart.yaml                          # Umbrella chart
├── values.yaml                         # Valores default
├── values-prod.yaml                    # Overrides produccion
├── templates/
│   ├── _helpers.tpl
│   ├── NOTES.txt
│   └── namespace.yaml                  # filmstars-prod
├── namespaces/
│   └── filmstars-prod.yaml             # Standalone reference
├── ingress/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       └── ingress.yaml                # IP.nip.io + cert-manager
├── configmaps/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       └── configmaps.yaml             # Config por servicio
├── secrets/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       ├── db-credentials.yaml
│       ├── jwt-secret.yaml
│       └── rabbitmq-credentials.yaml
├── hpa/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       └── hpas.yaml
├── pdb/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       └── pdbs.yaml
├── deployments/
│   ├── api-gateway/
│   │   ├── Chart.yaml
│   │   ├── values.yaml
│   │   └── templates/
│   │       ├── deployment.yaml
│   │       └── service.yaml
│   ├── auth-service/
│   ├── admin-service/
│   ├── ubicacion-funciones/
│   ├── peliculas-categoria/
│   ├── compra-boletos/
│   ├── seleccion-asientos/
│   ├── client/
│   ├── postgresql/
│   │   ├── Chart.yaml
│   │   ├── values.yaml
│   │   └── templates/
│   │       ├── statefulset.yaml
│   │       ├── service.yaml
│   │       └── pvc.yaml
│   └── rabbitmq/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│           ├── statefulset.yaml
│           ├── service.yaml
│           └── pvc.yaml
└── services/
    └── external-services.yaml
```

### Cada deployment incluye:
- `strategy: RollingUpdate` (maxSurge: 1, maxUnavailable: 0)
- `resources.requests/limits` obligatorios
- `readinessProbe: GET /ready`
- `livenessProbe: GET /health`
- `envFrom: configMapRef + secretRef`
- Namespace: `filmstars-prod`

### PostgreSQL
5 instancias como StatefulSet, cada una con PVC 5Gi. Headless service para acceso individual.

### Ingress
```yaml
annotations:
  cert-manager.io/cluster-issuer: letsencrypt-prod
hosts:
  - host: <IP>.nip.io
    paths:
      - / → client
      - /api → api-gateway
tls:
  - secretName: filmstars-tls
```

---

## Fase 3: CI/CD Pipeline

### `.github/workflows/ci-cd.yml`

```
on:
  push:
    branches: [develop, 'release-*']

jobs:
  version:
    # develop → "develop-<short-sha>"
    # release-V1.0.0 → "V1.0.0"
    outputs:
      image_tag: ${{ steps.tag.outputs.tag }}
      registry: ${{ steps.registry.outputs.registry }}

  test: (matrix x7)
    - checkout, node 20, pnpm
    - pnpm test:cov → coverage >= 75%
    - upload artifact JSON

  test-report:
    - download artifacts
    - generar HTML
    - fail si coverage < 75%

  build: (matrix x8)
    - develop → Docker Hub login → push <user>/filmstars-<name>:develop-<sha>
    - release-* → Harbor login → push <server>/filmstars/<name>:<version>

  build-report:
    - generar HTML report

  deploy-local:
    if: develop
    runs-on: self-hosted
    - IMAGE_TAG=develop-<sha> docker compose pull + up -d

  deploy-k3s:
    if: release-*
    runs-on: ubuntu-latest
    - setup kubectl con KUBE_CONFIG
    - helm upgrade --install --wait
    - rollback automatico si falla
```

### Rollback K3s
- Auto: Si `helm --wait` falla → `helm rollback filmstars <prev>`
- Manual servicio: `kubectl rollout undo deployment/<svc> -n filmstars-prod`
- Manual global: `helm rollback filmstars <rev> -n filmstars-prod`

---

## Fase 4: Documentacion

Actualizar `docs/DEVOPS.md` con:
1. Tabla de 6 GitHub Secrets
2. Diagrama Mermaid CI/CD actualizado
3. ConfigMaps vs Secrets
4. Versionamiento de imagenes
5. Deploy K3s (helm commands)
6. Rollback procedures
7. Estructura k3s-deploy/
8. Health checks

---

## Archivos a modificar/crear

### Modificar (Fase 1)
1. `.gitignore`
2. `src/auth/src/app.module.ts`
3. `src/auth/src/auth/auth.module.ts`
4. `src/auth/src/auth/strategies/jwt.strategy.ts`
5. `src/auth/src/main.ts` — refactor dual transport
6. `src/admin-service/src/app.module.ts`
7. `src/admin-service/src/main.ts` — refactor dual transport
8. `src/ubicacion-funciones-service/src/app.module.ts`
9. `src/peliculas-categoria-service/src/app.module.ts`
10. `src/compra-boletos-service/src/app.module.ts`
11. `src/compra-boletos-service/src/main.ts` — agregar app.listen()
12. `src/seleccion-asientos/src/app.module.ts`
13. 7x `package.json` — agregar @nestjs/terminus, @nestjs/axios
14. 7x nuevo `src/*/src/health/health.controller.ts`
15. 7x nuevo `src/*/src/health/health.module.ts`
16. 8x Dockerfiles — HEALTHCHECK + fixes
17. `scripts/build-single.sh` — eliminar latest
18. `docker-compose.prod.yml` — eliminar default latest
19. `.github/workflows/ci-cd.yml` — reescritura completa

### Crear (Fase 2+3+4)
- Todo `k3s-deploy/` (~40+ archivos)
- `docs/DEVOPS.md` actualizado

---

## Verificacion

1. `./scripts/test-single.sh <service>` — coverage >= 75%
2. `docker build -f <dockerfile> .` — compila
3. `curl localhost:<port>/health` y `/ready` — health endpoints
4. `helm lint k3s-deploy/` — sintaxis valida
5. `helm template filmstars k3s-deploy/` — YAML correcto
6. Push develop → pipeline completo → deploy self-hosted
7. Push release-V0.0.1 → pipeline → push Harbor → deploy K3s
8. Simular fallo → rollback automatico
