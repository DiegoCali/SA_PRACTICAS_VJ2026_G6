# Justificación de Principios SOLID — API Gateway (`src/api-gateway`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase o módulo debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/api-gateway/src/auth/auth.controller.ts` — Controlador de autenticación.
![alt text](./img/image.png)
- `src/api-gateway/src/ubicacion/ubicacion.controller.ts` — Controlador de ubicación y funciones.
![alt text](./img/image-2.png)
- `src/api-gateway/src/peliculas/peliculas.controller.ts` — Controlador de películas.
![alt text](./img/image-1.png)
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Servicio de ubicación con lógica gRPC.
![alt text](./img/image-3.png)
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Servicio de películas con lógica gRPC.
![alt text](./img/image-4.png)
- `src/api-gateway/src/utils/proto-resolver.ts` — Utilidad de resolución de archivos `.proto`.
![alt text](./img/image-5.png)
- `src/api-gateway/src/validacion-boletos/validacion-boletos.controller.ts` — Controlador de validación de boletos.
![alt text](./img/image-18.png)


**Cómo se aplicó:**
- Cada módulo de dominio (`auth/`, `ubicacion/`, `peliculas/`, `validacion-boletos/`) es independiente y gestiona exclusivamente su área funcional.
- Los controladores de `ubicacion` y `peliculas` manejan el enrutamiento HTTP y delegan la comunicación gRPC a sus servicios respectivos.
- `AuthController` maneja las rutas HTTP de autenticación y consume directamente el cliente gRPC `AUTH_SERVICE`, por lo que su responsabilidad queda acotada al puente HTTP/gRPC de autenticación.
- Los servicios (`UbicacionService`, `PeliculasService`) encapsulan la comunicación con los microservicios backend vía gRPC, transformación de datos y manejo de promesas.
- `proto-resolver.ts` tiene una única función: resolver rutas de archivos proto para los distintos entornos (desarrollo y producción).
- **`ValidacionBoletosController`**: Recibe peticiones HTTP (`GET /admin/boletos/buscar`, `POST /admin/boletos/validar`, `POST /admin/boletos/forzar-validacion`), mapea parámetros y códigos de estado HTTP, delega toda la lógica a `ValidacionBoletosService`.
- **`ComprasService`** (api-gateway): Proxy exclusivo de comunicación gRPC hacia `compra-boletos-service`.

**Por qué se aplicó:**
- Si cambia el contrato gRPC de ubicación o películas, se modifica el servicio correspondiente (`ubicacion.service.ts` o `peliculas.service.ts`), sin afectar a los controladores HTTP de esos módulos. En autenticación, el ajuste se realiza en `auth.controller.ts` porque allí se consume directamente el cliente gRPC.
- Si cambia la estructura de rutas HTTP, solo se modifican los controladores.
- Si cambia la ubicación de los archivos proto, solo se modifica `proto-resolver.ts`.
- Si cambia la lógica post-validación (ej. marcar asiento en uso), solo se modifica `ValidacionBoletosService`; el controlador y el proxy gRPC no se ven afectados.
- Esto reduce el acoplamiento y hace que cada unidad de código sea mantenible de forma aislada.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"Las entidades de software deben estar abiertas para su extensión pero cerradas para su modificación."*

**Dónde se aplicó:**
- `src/api-gateway/src/app.module.ts` — Módulo raíz.
![alt text](./img/image-6.png)
- `src/api-gateway/src/ubicacion/ubicacion.module.ts` — Módulo de ubicación.
![alt text](./img/image-7.png)
- `src/api-gateway/src/peliculas/peliculas.module.ts` — Módulo de películas.
![alt text](./img/image-8.png)
- `src/api-gateway/src/auth/auth.module.ts` — Módulo de autenticación.
![alt text](./img/image-9.png)
- `src/api-gateway/src/validacion-boletos/validacion-boletos.module.ts` — Módulo de validación de boletos.
![alt text](./img/image-19.png)

**Cómo se aplicó:**
- El `AppModule` importa módulos independientes. Si se necesita agregar un nuevo microservicio (ej. `compra-boletos-service`), se crea un nuevo módulo NestJS dentro de `src/` y se importa en `AppModule` sin modificar los módulos existentes.
- Cada módulo registra su propio cliente gRPC mediante `ClientsModule.register()`. Nuevos clientes se agregan extendiendo el array del `ClientsModule`, no modificando código existente.
- `ValidacionBoletosModule` importa `ComprasModule`, `SeleccionModule`, `AdminModule`, `PeliculasModule`. Si se agrega un nuevo servicio externo (ej. `NotificacionesModule`), solo se añade al arreglo `imports` y se inyecta en `ValidacionBoletosService`. Las funcionalidades existentes (`validar`, `buscar`, `forzarValidacion`) no se modifican.

**Por qué se aplicó:**
- El sistema puede crecer agregando nuevos microservicios sin tocar el código de los módulos ya implementados y probados.
- La configuración de cada cliente gRPC está encapsulada en su módulo, lo que permite modificar parámetros (host, puerto, proto) de forma aislada.
- El módulo de validación puede incorporar nuevos flujos post-validación (ej. enviar correo, registrar auditoría) sin tocar el flujo central de validación existente.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa."*

**Dónde se aplicó:**
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Implementa `OnModuleInit`.
![alt text](./img/image-10.png)
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Implementa `OnModuleInit`.
![alt text](./img/image-11.png)
- `src/compra-boletos-service/src/compras/entities/boleto.entity.ts` — Entidad TypeORM tratada como `Repository<Boleto>`.

**Cómo se aplicó:**
- Tanto `UbicacionService` como `PeliculasService` implementan la interfaz `OnModuleInit` de NestJS. Al hacerlo, el framework puede invocar `onModuleInit()` en cualquier servicio que implemente esta interfaz sin importar su tipo concreto.
- NestJS trata a todas las clases que implementan `OnModuleInit` de manera intercambiable: las llama durante el ciclo de vida de la aplicación sin distinción.
- La entidad `Boleto` es tratada por TypeORM como `Repository<Boleto>` genérico. `ComprasService` (compra-boletos-service) inyecta `Repository<Boleto>` y usa los mismos métodos estándar (`findOne`, `createQueryBuilder`, `update`, `save`) que usaría con cualquier otra entidad.

**Por qué se aplicó:**
- Cualquier nuevo servicio que necesite inicialización asíncrona (ej. conexión gRPC) puede implementar `OnModuleInit` y será tratado de forma polimórfica por NestJS, sin necesidad de modificar el bootstrap de la aplicación.
- Cualquier entidad registrada en `TypeOrmModule.forFeature()` será tratada por TypeORM de manera uniforme, permitiendo reutilizar los mismos patrones en el servicio.
- Esto garantiza que todos los servicios sigan el mismo contrato de inicialización, mejorando la predecibilidad del sistema.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Interfaz `UbicacionFuncionesGrpc`.
![alt text](./img/image-12.png)
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Interfaz `PeliculasCategoriaGrpc`.
![alt text](./img/image-13.png)
- `src/api-gateway/src/auth/auth.controller.ts` — Interfaz `AuthGrpcService`.
![alt text](./img/image-14.png)
- `src/api-gateway/src/compras/compras.service.ts` — Interfaz `CompraBoletosGrpc`.

**Cómo se aplicó:**
- Se definieron interfaces locales y específicas, cada una con únicamente los métodos gRPC que necesita el consumidor:
  - `UbicacionFuncionesGrpc`: solo `getCiudades`, `getCinesByCiudad`, `getFuncionesByCine`, `getFuncionDetalle`.
  - `PeliculasCategoriaGrpc`: solo `getPeliculas`, `getPeliculasByCategoria`, `getPeliculaById`.
  - `AuthGrpcService`: solo `register`, `login`, `validateToken`, `updateProfile`.
  - `CompraBoletosGrpc`: solo `RealizarCompra`, `ValidarBoleto`, `ValidarBoletoPorId`, `BuscarBoletos`, `ConsultarCompra`, `CancelarCompra`.
- Los endpoints HTTP de validación de boletos también están segregados por operación: `GET /admin/boletos/buscar` (solo filtros), `POST /admin/boletos/validar` (solo `codigoQR`), `POST /admin/boletos/forzar-validacion` (solo `boletoId`).
- Ningún servicio depende de una interfaz monolítica con métodos de todos los dominios.

**Por qué se aplicó:**
- Si el microservicio de ubicaciones agrega un nuevo RPC, solo se actualiza la interfaz `UbicacionFuncionesGrpc`; `PeliculasService` y `AuthController` no se ven afectados.
- Si se agrega un nuevo filtro de búsqueda de boletos, solo se modifica `GET /admin/boletos/buscar`; los endpoints de validación permanecen intactos.
- Cada servicio consume exactamente los métodos que necesita, sin arrastrar dependencias innecesarias.
- Las interfaces son más pequeñas, fáciles de entender y de mockear en pruebas unitarias.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/api-gateway/src/ubicacion/ubicacion.controller.ts` — Dependencia de `UbicacionService`.
![alt text](./img/image-15.png)
- `src/api-gateway/src/peliculas/peliculas.controller.ts` — Dependencia de `PeliculasService`.
![alt text](./img/image-16.png)
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Dependencia de `ClientGrpc`.
![alt text](./img/image-17.png)
- `src/api-gateway/src/validacion-boletos/validacion-boletos.service.ts` — Dependencia de servicios inyectados.
- `src/api-gateway/src/compras/compras.service.ts` — Dependencia de `ClientGrpc` y proxy gRPC dinámico.

**Cómo se aplicó:**
- Los controladores reciben sus servicios mediante inyección de dependencias en el constructor (`private readonly ubicacionService: UbicacionService`), sin instanciarlos directamente. NestJS resuelve la dependencia en tiempo de ejecución.
- Los servicios reciben `ClientGrpc` (abstracción de `@nestjs/microservices`) mediante `@Inject('TOKEN')`, no una implementación concreta de gRPC.
- La comunicación gRPC se realiza a través de proxies generados dinámicamente (`client.getService<T>()`), no de stubs concretos acoplados a una librería específica.
- `ValidacionBoletosService` (módulo de alto nivel que orquesta la validación) no depende de clases concretas de comunicación gRPC ni de acceso a datos. Depende de abstracciones inyectadas: `AdminService`, `ComprasService`, `PeliculasService`, `SeleccionService`.

**Por qué se aplicó:**
- Si cambian host, puerto o archivo proto de un microservicio gRPC, el cambio se concentra en la configuración del `ClientsModule` de cada módulo. Si se cambiara completamente el transporte, también habría que ajustar la capa que consume `ClientGrpc`, por lo que el documento no asume que ese cambio sea automático.
- Si se cambia el mecanismo de comunicación con `compra-boletos-service` (ej. de gRPC a RabbitMQ), solo se modifica `ComprasService` (api-gateway); `ValidacionBoletosService` no requiere cambios porque depende de la abstracción `ComprasService`.
- Las pruebas unitarias pueden mockear `ClientGrpc` y simular respuestas gRPC sin necesidad de levantar un servidor gRPC real.
- La inyección de dependencias desacopla la creación de objetos de su uso, facilitando el testing y la reconfiguración del sistema.
