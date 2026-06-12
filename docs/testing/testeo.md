# Estrategia de Testing y Cobertura - FilmStars

## Objetivo

Cumplir el requisito de la Practica 3 para pruebas unitarias automatizadas en backend, con reportes legibles y un minimo obligatorio de 75% de cobertura en los componentes principales de logica de negocio.

El alcance aplica a los servicios backend ubicados en `src`:

- `auth`
- `api-gateway`
- `admin-service`
- `ubicacion-funciones-service`
- `peliculas-categoria-service`
- `seleccion-asientos`
- `compra-boletos-service`

No se incluye `src/client` porque corresponde al frontend, ni `src/protobufs` porque contiene contratos gRPC.

## Criterio de Cobertura

La cobertura se mide con Jest y `ts-jest`. Cada servicio genera:

- Reporte en consola: `text`
- Reporte navegable: `coverage/lcov-report/index.html`
- Reporte para herramientas externas: `lcov`

El umbral minimo configurado por servicio es:

| Metrica | Minimo |
|---|---:|
| Statements | 75% |
| Branches | 75% |
| Functions | 75% |
| Lines | 75% |

La cobertura se concentra en servicios, guards y clases con reglas de negocio. Se excluyen archivos de arranque, modulos Nest, entidades, DTOs, contratos y configuraciones, porque no concentran decisiones de negocio.

## Ubicacion de Pruebas

Las pruebas unitarias se ubican fuera de `src` para mantener separado el codigo productivo:

```text
src/<servicio>/
  src/
  test/
    unit/
      <modulo>/*.spec.ts
```

Los scripts `test` y `test:cov` ejecutan solo `test/unit/**/*.spec.ts`, porque `Practica3_FilmStars.md` solicita pruebas unitarias automatizadas y coverage.

## Enfoque Unitario y SOLID

Las pruebas se disenan como unitarias puras:

- No levantan PostgreSQL, RabbitMQ, servidores HTTP ni gRPC.
- Los repositorios TypeORM se sustituyen por mocks.
- Los clientes gRPC se sustituyen por observables mockeados.
- `JwtService`, cache, publishers y servicios externos se inyectan como dobles de prueba.

Esto preserva los principios SOLID:

- **SRP:** cada spec valida una clase con una responsabilidad concreta.
- **OCP:** las reglas extensibles, como precios o tipos de funcion, deben probarse por contrato para poder agregar nuevas reglas sin romper las existentes.
- **LSP:** los mocks respetan el contrato esperado por NestJS, TypeORM y los clientes gRPC.
- **ISP:** cada test usa solo el metodo que necesita.
- **DIP:** la logica se prueba sustituyendo dependencias por abstracciones inyectadas.

La justificacion SOLID por modulo se mantiene en:

- `docs/autenticacion-sesion/SOLID.md`
- `docs/api-gateway/SOLID.md`
- `docs/ubicacion-funciones/SOLID.md`
- `docs/peliculas-categoria/SOLID.md`
- `docs/seleccion-asientos/SOLID.md`
- `docs/compra-boletos/SOLID.md`

## Casos Cubiertos

### Autenticacion y sesion

- Registro exitoso con password hasheada.
- Rechazo de email duplicado.
- Login exitoso con emision de JWT.
- Login invalido.
- Actualizacion de perfil y cambio de password.
- Validacion de token valido e invalido.

### API Gateway

- `AuthGuard` permite rutas publicas.
- `AuthGuard` rechaza token ausente o invalido.
- `AuthGuard` agrega `request.user` cuando el token es valido.
- `RolesGuard` permite roles autorizados y rechaza roles no autorizados.

### Seleccion de asientos

- Consulta de mapa con asientos reservados.
- Rechazo de asientos duplicados o ya ocupados.
- Creacion de reserva temporal.
- Confirmacion, cancelacion y consulta de reservas.

### Compra de boletos

- Rechazo de compra con reserva ausente, expirada o invalida.
- Calculo de total por precio unitario y cantidad de asientos.
- Procesamiento de pago simulado.
- Generacion de un boleto por asiento.
- Publicacion de confirmacion y limpieza de cache.
- Consulta y cancelacion de compra.

### Cartelera, ubicacion y administracion

- Filtros de peliculas activas y categoria.
- Consulta de ciudades activas.
- Conteo de funciones activas por cine.
- Consulta de funciones por cine, fecha y tipo.
- CRUD administrativo de cines, salas y funciones.

## Como Ejecutar

Ejecutar pruebas unitarias de un servicio:

```bash
cd src/compra-boletos-service
pnpm install
pnpm test:cov
```

Si pnpm intenta verificar dependencias antes de ejecutar el script y falla por builds ignorados, ejecutar:

```bash
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm test:cov
```

Ejecutar todos los servicios backend:

```bash
for service in admin-service api-gateway auth compra-boletos-service peliculas-categoria-service seleccion-asientos ubicacion-funciones-service; do
  echo "==> $service"
  (cd "src/$service" && pnpm install && pnpm test:cov)
done
```

Los reportes HTML quedan en:

```text
src/<servicio>/coverage/lcov-report/index.html
```

## Criterio de Aceptacion

La entrega cumple cuando:

- Todos los comandos `pnpm test:cov` finalizan exitosamente.
- Ningun servicio backend queda debajo del 75% configurado.
- Los reportes HTML y LCOV se generan por servicio.
- Las pruebas no requieren servicios externos levantados.
- Solo existen specs unitarios dentro de la estrategia de testing.
- Las reglas criticas del flujo FilmStars quedan cubiertas por specs unitarios.
