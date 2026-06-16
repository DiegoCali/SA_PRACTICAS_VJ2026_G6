# FilmStars - Sistema de Reserva de Boletos de Cine

Plataforma de venta de boletos en linea construida como arquitectura SOA con microservicios.

## Stack

- **Backend:** NestJS, gRPC, TypeORM, PostgreSQL, RabbitMQ
- **Frontend:** React + Vite
- **Infraestructura:** Docker, Docker Hub, GitHub Actions CI/CD, AWS (3 VMs)
- **Seguridad:** JWT, roles (admin/user)

## Servicios

| Servicio | Puerto | Protocolo |
|---|---|---|
| client (frontend) | 5173 | HTTP |
| api-gateway | 3000 | REST |
| auth | 50052 | gRPC |
| peliculas-categoria | 50053 | gRPC |
| ubicacion-funciones | 50051 | gRPC |
| compra-boletos | 50054 | gRPC |
| seleccion-asientos | 50055 | gRPC |
| admin-service | 50056 | gRPC |

## Inicio rapido

```bash
# Desarrollo local
docker compose -f docker-compose.local.yml up -d

# Produccion (requiere imagenes en Docker Hub)
DOCKER_USERNAME=tu-user IMAGE_TAG=latest docker compose -f docker-compose.prod.yml up -d
```

## CI/CD

| Rama | Despliegue |
|---|---|
| `develop` | diego-desktop (self-hosted runner, staging) |
| `release-V*` | AWS (3 VMs: presentation, business, data) |

## Documentacion

- [DEVOPS.md](docs/DEVOPS.md) - Pipeline CI/CD, VMs, secrets
- [README.md](docs/README.md) - Detalles de cada servicio, endpoints, gRPC, etc.
