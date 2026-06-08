# Justificación de Principios SOLID — Servicio de Selección de Asientos (`src/seleccion-asientos`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase o módulo debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/seleccion-asientos/src/controllers/reserva.controller.ts` — Controlador HTTP de reservas.
![alt text](./img/image.png)
- `src/seleccion-asientos/src/services/reserva.service.ts` — Lógica de reserva y consulta de asientos.
![alt text](./img/image-1.png)
- `src/seleccion-asientos/src/entities/reserva.entity.ts` — Entidad de persistencia `Reserva`.
![alt text](./img/image-2.png)
- `src/seleccion-asientos/src/dto/select-seats.dto.ts` — DTO de selección de asientos.
![alt text](./img/image-3.png)
- `src/seleccion-asientos/src/rabbitmq/publisher.ts` — Publicador de eventos RabbitMQ.
![alt text](./img/image-4.png)
- `src/seleccion-asientos/src/rabbitmq/consumer.ts` — Consumidor de eventos RabbitMQ.
![alt text](./img/image-5.png)

**Cómo se aplicó:**
- `ReservaController` solo expone endpoints HTTP de prueba (`/api/v1/mapa`, `/api/v1/seleccionar`, `/api/v1/reservas/:reservaId`) y delega la lógica a `ReservaService`.
- `ReservaService` contiene la lógica de negocio para obtener mapa, seleccionar asientos, crear reserva temporal, confirmar, cancelar y consultar reservas.
- `Reserva` solo representa la tabla `reservas` y sus columnas (`usuarioId`, `funcionId`, `asientos`, fechas y estado).
- `SelectSeatsDto` solo valida la entrada necesaria para seleccionar asientos.
- `GrpcServer` solo adapta las llamadas gRPC definidas en `src/protobufs/reserva.proto` hacia `ReservaService` y publica eventos relacionados.
- `RabbitMQPublisher` solo publica eventos (`reserva.created`, `payment.requested`, `reserva.cancelled`).
- `RabbitMQConsumer` solo consume eventos de confirmación de pago (`payment.confirmed`).

**Por qué se aplicó:**
- Si cambia la lógica de validación de asientos, se modifica `ReservaService` sin tocar el controlador HTTP, la entidad o RabbitMQ.
- Si cambia el contrato gRPC, se ajusta `GrpcServer` y/o `reserva.proto`, manteniendo la lógica de negocio centralizada en `ReservaService`.
- Si cambia el modelo de persistencia, el primer punto de ajuste es `Reserva`, no toda la aplicación.
- Esta separación mejora la cohesión de cada clase y reduce el acoplamiento entre transporte, persistencia y reglas de negocio.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"Las entidades de software deben estar abiertas para su extensión pero cerradas para su modificación."*

**Dónde se aplicó:**
- `src/seleccion-asientos/src/app.module.ts` — Registro de módulos, controladores y providers.
![alt text](./img/image-6.png)
- `src/seleccion-asientos/src/rabbitmq/rabbitmq.module.ts` — Módulo de mensajería.
![alt text](./img/image-7.png)
- `src/seleccion-asientos/src/grpc/server.ts` — Registro de métodos gRPC.
![alt text](./img/image-8.png)

**Cómo se aplicó:**
- `AppModule` importa `RabbitMQModule` y registra `ReservaController` y `ReservaService`. Nuevas capacidades pueden agregarse creando nuevos providers o módulos sin reescribir los existentes.
- `RabbitMQModule` encapsula `RabbitMQPublisher` y `RabbitMQConsumer`. Nuevos publicadores o consumidores se agregan al módulo sin alterar el servicio de reservas.
- `GrpcServer` registra métodos gRPC separados (`SeleccionarAsientos`, `ObtenerReserva`, `CancelarReserva`, `ObtenerMapa`). Nuevos RPC pueden agregarse como nuevos handlers respetando el contrato proto.

**Por qué se aplicó:**
- El servicio puede extenderse con nuevos eventos, consumidores o endpoints sin modificar la lógica existente de selección de asientos.
- La arquitectura permite crecer por módulos: si se agrega expiración automática de reservas, puede implementarse como un provider o consumidor adicional sin reemplazar `ReservaService`.
- Se reduce el riesgo de regresiones porque las extensiones se agregan en puntos definidos del sistema.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas o implementaciones de un contrato deben poder sustituirse sin alterar el comportamiento esperado del programa."*

**Dónde se aplicó:**
- `src/seleccion-asientos/src/rabbitmq/publisher.ts` — Implementa `OnModuleInit`.
![alt text](./img/image-9.png)
- `src/seleccion-asientos/src/rabbitmq/consumer.ts` — Implementa `OnModuleInit`.
![alt text](./img/image-10.png)

**Cómo se aplicó:**
- `RabbitMQPublisher` y `RabbitMQConsumer` implementan el contrato `OnModuleInit` de NestJS. El framework puede invocar `onModuleInit()` en ambos providers durante el ciclo de vida de la aplicación sin conocer su clase concreta.
- Ambos componentes respetan el mismo contrato de inicialización, aunque uno publique eventos y el otro consuma mensajes.

**Por qué se aplicó:**
- Si se crea un nuevo provider de mensajería que implemente `OnModuleInit`, NestJS lo inicializará de forma consistente sin cambios en `main.ts`.
- El sistema depende del contrato de ciclo de vida del framework, no de llamadas manuales específicas para cada clase.
- Esto mantiene la sustituibilidad de providers inicializables dentro del contenedor de NestJS.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/seleccion-asientos/src/dto/select-seats.dto.ts` — DTO específico para selección de asientos.
![alt text](./img/image-11.png)
- `src/protobufs/reserva.proto` — Contrato gRPC separado por operaciones.
![alt text](./img/image-12.png)
- `src/seleccion-asientos/src/grpc/client.ts` — Métodos gRPC específicos.
![alt text](./img/image-13.png)
- `src/seleccion-asientos/src/services/reserva.service.ts` — Métodos de servicio separados.
![alt text](./img/image-14.png)

**Cómo se aplicó:**
- `SelectSeatsDto` contiene únicamente los campos necesarios para seleccionar asientos: `salaId`, `usuarioId`, `funcionId` y `asientosIds`.
- El proto define operaciones independientes: `SeleccionarAsientos`, `ObtenerReserva`, `CancelarReserva` y `ObtenerMapa`.
- `GrpcClient` expone métodos específicos para cada operación en vez de un método genérico con payloads mezclados.
- `ReservaService` separa las responsabilidades en métodos concretos: `obtenerMapa`, `seleccionarYReservar`, `confirmarReserva`, `cancelarReserva` y `obtenerReserva`.

**Por qué se aplicó:**
- Cada consumidor usa solo la operación y los datos que necesita.
- Si cambia el flujo de cancelación, se modifica `cancelarReserva` sin afectar `seleccionarYReservar` u `obtenerMapa`.
- Las entradas son más fáciles de validar, probar y documentar porque cada DTO o método representa una acción concreta.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/seleccion-asientos/src/controllers/reserva.controller.ts` — Dependencia de `ReservaService`.
![alt text](./img/image-15.png)
- `src/seleccion-asientos/src/services/reserva.service.ts` — Dependencia de `Repository<Reserva>`.
![alt text](./img/image-16.png)
- `src/seleccion-asientos/src/grpc/server.ts` — Dependencias de `ReservaService` y `RabbitMQPublisher`.
![alt text](./img/image-17.png)
- `src/seleccion-asientos/src/app.module.ts` — Configuración de TypeORM con `TypeOrmModule`.
![alt text](./img/image-18.png)

**Cómo se aplicó:**
- `ReservaController` recibe `ReservaService` por inyección de dependencias, no lo instancia directamente.
- `ReservaService` depende de `Repository<Reserva>`, una abstracción de TypeORM, inyectada mediante `@InjectRepository(Reserva)`.
- `GrpcServer` recibe `ReservaService` y `RabbitMQPublisher` por constructor desde `main.ts`, por lo que no crea internamente la lógica de negocio ni el publicador.
- `AppModule` configura la base de datos con `TypeOrmModule.forRootAsync()` y `ConfigService`, separando configuración de infraestructura y lógica de negocio.

**Por qué se aplicó:**
- La lógica de reserva no depende de una conexión manual a PostgreSQL; depende de `Repository<Reserva>`, lo que facilita pruebas y configuración.
- El controlador HTTP y el servidor gRPC pueden reutilizar el mismo `ReservaService`, evitando duplicar reglas de negocio.
- RabbitMQ queda desacoplado de la reserva: `GrpcServer` coordina la publicación de eventos, mientras `ReservaService` se mantiene centrado en persistencia y reglas de reserva.
- Las dependencias pueden mockearse en pruebas unitarias sin levantar base de datos, RabbitMQ ni servidor gRPC real.
