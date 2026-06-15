# Justificación de Principios SOLID — Servicio de Películas por Categoría (`src/peliculas-categoria-service`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase o módulo debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/peliculas-categoria-service/src/peliculas-categoria.controller.ts` — Controlador gRPC.
![alt text](./img/image.png)
- `src/peliculas-categoria-service/src/pelicula/pelicula.service.ts` — Servicio de películas.
![alt text](./img/image-1.png)
- `src/peliculas-categoria-service/src/common/pagination.dto.ts` — Contratos internos de paginación.
- `src/peliculas-categoria-service/src/common/pagination.util.ts` — Normalización y cálculo de paginación.
- `src/peliculas-categoria-service/src/pelicula/entities/pelicula.entity.ts` — Entidad Película.
![alt text](./img/image-2.png)
- `src/peliculas-categoria-service/src/rabbit/rabbit-publisher.service.ts` — Publicador RabbitMQ.
![alt text](./img/image-3.png)
- `src/peliculas-categoria-service/src/rabbit/rabbit-consumer.service.ts` — Consumidor RabbitMQ.
![alt text](./img/image-4.png)
- `src/peliculas-categoria-service/src/utils/proto-resolver.ts` — Utilidad de resolución de protos.
![alt text](./img/image-5.png)

**Cómo se aplicó:**
- **`PeliculasCategoriaController`**: Su única responsabilidad es recibir peticiones gRPC, invocar al servicio correspondiente y publicar eventos de auditoría. No conoce cómo se consulta la base de datos ni cómo se configura RabbitMQ.
- **`PeliculaService`**: Contiene exclusivamente la lógica de consulta de películas (`findPaginated`, `findDistinctGeneros`, `findById`), delegando el acceso a datos a TypeORM.
- **`pagination.dto.ts`**: Define las estructuras `PaginationParams` y `PaginatedResult<T>`.
- **`pagination.util.ts`**: Normaliza `page`/`per_page`, calcula `skip` y calcula `totalPages`.
- **`PeliculaEntity`**: Representa únicamente la tabla `pelicula` en PostgreSQL, con sus columnas y tipos.
- **`RabbitPublisher`**: Su única responsabilidad es emitir eventos a RabbitMQ mediante `ClientProxy.emit()`.
- **`RabbitConsumer`**: Su única responsabilidad es escuchar eventos de RabbitMQ mediante `@EventPattern()`.
- **`proto-resolver.ts`**: Solo resuelve rutas de archivos proto para distintos entornos.

**Por qué se aplicó:**
- Si cambia la lógica de consulta de películas (ej. agregar filtro por ciudad), solo se modifica `PeliculaService`; el controlador y los componentes de RabbitMQ no se ven afectados.
- Si cambia la política de paginación (ej. máximo por página), solo se modifica `pagination.util.ts`.
- Si cambia el esquema de RabbitMQ (ej. nombre de cola, exchange), solo se modifican `RabbitPublisher` y `RabbitConsumer`; la lógica de negocio de películas permanece intacta.
- Cada clase tiene una única razón para cambiar, lo que minimiza el impacto de las modificaciones.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"Las entidades de software deben estar abiertas para su extensión pero cerradas para su modificación."*

**Dónde se aplicó:**
- `src/peliculas-categoria-service/src/peliculas-categoria.controller.ts` — Métodos gRPC extensibles.
![alt text](./img/image-6.png)
- `src/peliculas-categoria-service/src/rabbit/rabbit-consumer.service.ts` — Manejadores de eventos extensibles.
![alt text](./img/image-7.png)

**Cómo se aplicó:**
- El controlador expone métodos gRPC específicos (`GetPeliculas`, `GetGeneros`, `GetPeliculaById`). Nuevos RPC se agregan como nuevos métodos con `@GrpcMethod()` sin modificar los existentes.
- La consulta `GetPeliculas` se extendió con filtros y paginación en el request (`page`, `per_page`, `categoria`, `genero`, `q`) sin cambiar los demás RPC.
- `RabbitConsumer` escucha eventos con `@EventPattern('cartelera.consultada')`. Nuevos tipos de eventos se agregan como nuevos métodos decorados sin alterar el manejador existente.

**Por qué se aplicó:**
- El servicio puede crecer con nuevos endpoints de consulta y nuevos eventos de auditoría sin riesgo de regresión sobre la funcionalidad existente.
- La extensión se logra agregando código nuevo (abierto a extensión), no modificando el existente (cerrado a modificación).

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa."*

**Dónde se aplicó:**
- `src/peliculas-categoria-service/src/rabbit/rabbit-publisher.service.ts` — Implementa `OnModuleInit`.
![alt text](./img/image-8.png)

**Cómo se aplicó:**
- `RabbitPublisher` implementa `OnModuleInit` para inicializar el `ClientProxy` de RabbitMQ. NestJS trata a todos los servicios que implementan esta interfaz de forma polimórfica, invocando `onModuleInit()` durante el ciclo de vida sin importar el tipo concreto.
- El servicio no requiere llamadas manuales desde `main.ts`; basta con cumplir el contrato `OnModuleInit` para que el framework lo inicialice igual que a cualquier otro provider con ciclo de vida.

**Por qué se aplicó:**
- Cualquier nuevo publicador de RabbitMQ puede implementar `OnModuleInit` y será inicializado automáticamente por NestJS sin cambios en el bootstrap.
- Esto mantiene la sustituibilidad dentro del ciclo de vida de NestJS: el framework puede tratar al provider por el contrato que implementa, no por su clase concreta.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/peliculas-categoria-service/src/pelicula/pelicula.service.ts` — Métodos específicos de consulta.
![alt text](./img/image-9.png)
- `src/peliculas-categoria-service/src/rabbit/rabbit-publisher.service.ts` — Publicador segregado.
![alt text](./img/image-10.png)
- `src/peliculas-categoria-service/src/rabbit/rabbit-consumer.service.ts` — Consumidor segregado.
![alt text](./img/image-11.png)

**Cómo se aplicó:**
- `PeliculaService` expone métodos de consulta pequeños y específicos:
  - `findPaginated(params, filters)` — devuelve únicamente la página solicitada y sus metadatos.
  - `findDistinctGeneros()` — devuelve géneros activos para los filtros del frontend.
  - `findById(id)` — solo busca una película activa por ID.
- Las utilidades de paginación separan el cálculo de `skip` y `totalPages` de la lógica de negocio.
- La publicación y el consumo de mensajes RabbitMQ están segregados en dos clases separadas (`RabbitPublisher` y `RabbitConsumer`), en lugar de una clase monolítica que haga ambas cosas.
- Cada método gRPC en el controlador llama a un servicio y a un publicador específicos, sin mezclar responsabilidades.

**Por qué se aplicó:**
- Un consumidor de `findById` no necesita conocer la paginación, y un consumidor de `findDistinctGeneros` no necesita conocer los filtros del catálogo.
- El frontend puede solicitar géneros sin depender del contrato completo de consulta paginada.
- Separar `RabbitPublisher` de `RabbitConsumer` permite que cada uno evolucione de forma independiente: si el formato del evento de auditoría cambia, solo se modifica el publicador; si la lógica de procesamiento del evento cambia, solo se modifica el consumidor.
- Las interfaces pequeñas son más fáciles de mockear, probar y documentar.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/peliculas-categoria-service/src/pelicula/pelicula.service.ts` — Dependencia de `Repository<Pelicula>`.
![alt text](./img/image-12.png)
- `src/peliculas-categoria-service/src/peliculas-categoria.controller.ts` — Dependencias de `PeliculaService` y `RabbitPublisher`.
![alt text](./img/image-13.png)
- `src/peliculas-categoria-service/src/rabbit/rabbit-publisher.service.ts` — Dependencia de `ClientProxyFactory`.
![alt text](./img/image-14.png)

**Cómo se aplicó:**
- `PeliculaService` (módulo de alto nivel) depende de `Repository<Pelicula>`, una abstracción provista por TypeORM, no de una conexión concreta a PostgreSQL. Se inyecta mediante `@InjectRepository(Pelicula)`.
- `findPaginated()` usa `Repository<Pelicula>.findAndCount()` con `skip` y `take`, por lo que el servicio depende de la abstracción de repositorio y no de SQL manual ni de un cliente PostgreSQL directo.
- `PeliculasCategoriaController` recibe `PeliculaService` y `RabbitPublisher` mediante inyección en el constructor (`private readonly peliculaService: PeliculaService`), sin instanciarlos directamente.
- `RabbitPublisher` crea su cliente mediante `ClientProxyFactory.create()`, una fábrica abstracta proporcionada por `@nestjs/microservices`, y expone un método de alto nivel (`publishCarteleraConsultada`) que abstrae los detalles del transporte.

**Por qué se aplicó:**
- Si se cambia la configuracion de base de datos manteniendo TypeORM, `PeliculaService` no requiere cambios porque depende de `Repository<T>` y no de una conexion PostgreSQL creada manualmente. Si se migrara a otro ORM, si habria que adaptar esta dependencia.
- Si se cambia el transporte de mensajería (de RabbitMQ a Kafka), solo se modifica la configuración en `RabbitPublisher`; `PeliculasCategoriaController` no se ve afectado porque depende de la abstracción `RabbitPublisher`, no de los detalles del transporte.
- Las pruebas unitarias pueden mockear `Repository<Pelicula>` y `RabbitPublisher` para probar el controlador y el servicio de forma aislada, sin base de datos real ni conexión a RabbitMQ.
- La inyección de dependencias desacopla la creación de objetos de su uso, lo que facilita la reconfiguración, el testing y el mantenimiento del sistema.
