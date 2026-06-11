# Justificación de Principios SOLID — Servicio de Compra de Boletos (`src/compra-boletos-service`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase o módulo debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/compra-boletos-service/src/modules/compras/compras.controller.ts` — Controlador gRPC de compras.
![alt text](img/image.png)
- `src/compra-boletos-service/src/modules/compras/compras.service.ts` — Lógica de compra, emisión de boletos y cancelación.
![alt text](img/image-1.png)
- `src/compra-boletos-service/src/modules/pagos/pagos.service.ts` — Procesamiento de pago simulado.
![alt text](img/image-2.png)
- `src/compra-boletos-service/src/cache/reserva-cache.service.ts` — Cache temporal de reservas recibidas por eventos.
![alt text](img/image-3.png)
- `src/compra-boletos-service/src/rabbitmq/publisher.ts` — Publicador de eventos RabbitMQ.
![alt text](img/image-4.png)
- `src/compra-boletos-service/src/rabbitmq/consumer.ts` — Consumidor de eventos RabbitMQ.
![alt text](img/image-5.png)
- `src/compra-boletos-service/src/models/compra.model.ts` — Entidad `Compra`.
![alt text](img/image-6.png)
- `src/compra-boletos-service/src/models/pago.model.ts` — Entidad `Pago`.
![alt text](img/image-7.png)

**Cómo se aplicó:**
- `ComprasController` solo recibe llamadas gRPC (`RealizarCompra`, `CancelarCompra`, `ConsultarCompra`) y delega la lógica a `ComprasService`.
- `ComprasService` concentra el flujo de negocio de compra: valida reserva en cache, calcula total, registra compra, procesa pago, genera boletos, publica confirmación y consulta/cancela compras.
- `PagosService` se mantiene separado para encapsular el procesamiento de pago simulado.
- `ReservaCacheService` solo administra reservas temporales en memoria con TTL.
- `Publisher` solo publica eventos hacia RabbitMQ, especialmente `payment.confirmed`.
- `Consumer` solo consume eventos `reserva.created` y `payment.requested`, guardando la reserva en cache.
- Los modelos `Compra`, `Pago` y `Boleto` solo representan tablas de base de datos.

**Por qué se aplicó:**
- Si cambia la lógica de pago, se modifica `PagosService` sin tocar el controlador ni las entidades.
- Si cambia el formato de los eventos RabbitMQ, se ajustan `Publisher` o `Consumer` sin modificar la persistencia de compras.
- Si cambia el modelo de boleto o compra, se modifica la entidad correspondiente y las consultas que la usen.
- La separación mejora la cohesión y evita mezclar transporte gRPC, mensajería, cache, pago y persistencia en una sola clase.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"Las entidades de software deben estar abiertas para su extensión pero cerradas para su modificación."*

**Dónde se aplicó:**
- `src/compra-boletos-service/src/app.module.ts` — Composición de módulos del servicio.
![alt text](img/image-8.png)
- `src/compra-boletos-service/src/modules/compras/compras.module.ts` — Módulo de compras.
![alt text](img/image-9.png)
- `src/compra-boletos-service/src/modules/pagos/pagos.module.ts` — Módulo de pagos.
![alt text](img/image-10.png)
- `src/compra-boletos-service/src/rabbitmq/rabbitmq.module.ts` — Módulo de mensajería.
![alt text](img/image-11.png)
- `src/compra-boletos-service/src/modules/compras/compras.controller.ts` — Métodos gRPC separados.
![alt text](img/image-12.png)

**Cómo se aplicó:**
- `AppModule` integra módulos independientes (`CacheModule`, `RabbitMQModule`, `PagosModule`, `ComprasModule`). Nuevas capacidades pueden agregarse como módulos sin reescribir los existentes.
- `ComprasModule` agrupa entidades y servicios relacionados con compra, mientras `PagosModule` expone `PagosService` de forma independiente.
- `ComprasController` define métodos gRPC separados; nuevos casos como reimpresión de boleto o consulta por NIT pueden agregarse como nuevos métodos sin modificar los existentes.

**Por qué se aplicó:**
- El servicio puede crecer agregando funcionalidades nuevas de compra, pago o emisión de boletos sin alterar los flujos actuales.
- La arquitectura modular de NestJS permite extender el sistema registrando nuevos providers, controllers o módulos.
- Se reduce el riesgo de regresiones porque las extensiones se agregan en puntos controlados.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las implementaciones de un contrato deben poder usarse sin alterar el comportamiento esperado del programa."*

**Dónde se aplicó:**
- `src/compra-boletos-service/src/cache/reserva-cache.service.ts` — Implementa `OnModuleInit`.
![alt text](img/image-13.png)
- `src/compra-boletos-service/src/rabbitmq/publisher.ts` — Implementa `OnModuleInit`.
![alt text](img/image-14.png)
- `src/compra-boletos-service/src/rabbitmq/consumer.ts` — Implementa `OnModuleInit`.
![alt text](img/image-15.png)

**Cómo se aplicó:**
- `ReservaCacheService`, `Publisher` y `Consumer` implementan el contrato de ciclo de vida `OnModuleInit` de NestJS.
- El framework puede inicializar estos providers por contrato, sin necesitar conocer su clase concreta.
- Cada clase inicializa su recurso específico: cache con limpieza periódica, publisher con conexión RabbitMQ y consumer con consumo de colas.

**Por qué se aplicó:**
- Cualquier provider futuro que requiera inicialización puede implementar `OnModuleInit` y ser tratado por NestJS de la misma forma.
- La inicialización se mantiene uniforme dentro del contenedor de dependencias.
- El comportamiento esperado del framework no depende de detalles concretos de cada clase.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/compra-boletos-service/src/modules/compras/compras.controller.ts` — Métodos gRPC segregados.
![alt text](img/image-16.png)
- `src/compra-boletos-service/src/modules/compras/compras.service.ts` — Métodos de negocio separados.
![alt text](img/image-17.png)
- `src/compra-boletos-service/src/cache/reserva-cache.service.ts` — Interfaz `ReservaCacheData`.
![alt text](img/image-18.png)
- `src/protobufs/compra-boletos-service.proto` — Contrato gRPC del servicio de compra.
![alt text](img/image-19.png)

**Cómo se aplicó:**
- El controlador separa las operaciones en métodos específicos: `realizarCompra`, `cancelarCompra` y `consultarCompra`.
- `ComprasService` separa la lógica en operaciones concretas: `realizarCompra`, `cancelarCompra`, `consultarCompra` y el helper privado `generarQR`.
- `ReservaCacheData` define únicamente los campos necesarios para validar una reserva en proceso de pago: `reservaId`, `usuarioId`, `funcionId`, `salaId`, `asientos`, `expiraEn` y `estado`.
- El contrato gRPC expone operaciones independientes para que cada cliente invoque solo lo que necesita.

**Por qué se aplicó:**
- Un cliente que consulta una compra no necesita enviar datos de pago ni asientos.
- Un flujo de cancelación no depende de la estructura completa de realizar compra.
- Las operaciones pequeñas facilitan validación, pruebas unitarias y evolución del contrato gRPC.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/compra-boletos-service/src/modules/compras/compras.controller.ts` — Dependencia de `ComprasService`.
![alt text](img/image-20.png)
- `src/compra-boletos-service/src/modules/compras/compras.service.ts` — Dependencias de repositorios, cache, pagos y publisher.
![alt text](img/image-21.png)
- `src/compra-boletos-service/src/app.module.ts` — Configuración de TypeORM mediante `TypeOrmModule.forRootAsync()`.
![alt text](img/image-22.png)
- `src/compra-boletos-service/src/modules/compras/compras.module.ts` — Registro de repositorios con `TypeOrmModule.forFeature()`.
![alt text](img/image-23.png)

**Cómo se aplicó:**
- `ComprasController` recibe `ComprasService` por inyección de dependencias, sin instanciarlo directamente.
- `ComprasService` depende de `Repository<Compra>`, `Repository<Pago>` y `Repository<Boleto>`, abstracciones de TypeORM inyectadas mediante `@InjectRepository()`.
- `ComprasService` recibe `ReservaCacheService`, `PagosService` y `Publisher` por constructor, lo que permite reemplazarlos o mockearlos en pruebas.
- `AppModule` obtiene la configuración de base de datos desde `ConfigService`, separando configuración de infraestructura y lógica de negocio.

**Por qué se aplicó:**
- La lógica de compra no depende de una conexión manual a PostgreSQL, sino de repositorios inyectados.
- El pago simulado puede evolucionar a una pasarela real reemplazando o extendiendo `PagosService` sin cambiar el controlador.
- RabbitMQ queda encapsulado en `Publisher` y `Consumer`, por lo que `ComprasService` no maneja directamente canales ni exchanges.
- Esta inversión de dependencias facilita pruebas unitarias, cambios de infraestructura y menor acoplamiento entre capas.
