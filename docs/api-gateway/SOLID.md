# Justificación de Principios SOLID — API Gateway (`src/api-gateway`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase o módulo debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/api-gateway/src/auth/auth.controller.ts` — Controlador de autenticación.
- `src/api-gateway/src/ubicacion/ubicacion.controller.ts` — Controlador de ubicación y funciones.
- `src/api-gateway/src/peliculas/peliculas.controller.ts` — Controlador de películas.
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Servicio de ubicación con lógica gRPC.
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Servicio de películas con lógica gRPC.
- `src/api-gateway/src/utils/proto-resolver.ts` — Utilidad de resolución de archivos `.proto`.

**Cómo se aplicó:**
- Cada módulo de dominio (`auth/`, `ubicacion/`, `peliculas/`) es independiente y gestiona exclusivamente su área funcional.
- Los controladores de `ubicacion` y `peliculas` manejan el enrutamiento HTTP y delegan la comunicación gRPC a sus servicios respectivos.
- `AuthController` maneja las rutas HTTP de autenticación y consume directamente el cliente gRPC `AUTH_SERVICE`, por lo que su responsabilidad queda acotada al puente HTTP/gRPC de autenticación.
- Los servicios (`UbicacionService`, `PeliculasService`) encapsulan la comunicación con los microservicios backend vía gRPC, transformación de datos y manejo de promesas.
- `proto-resolver.ts` tiene una única función: resolver rutas de archivos proto para los distintos entornos (desarrollo y producción).

**Por qué se aplicó:**
- Si cambia el contrato gRPC de ubicación o películas, se modifica el servicio correspondiente (`ubicacion.service.ts` o `peliculas.service.ts`), sin afectar a los controladores HTTP de esos módulos. En autenticación, el ajuste se realiza en `auth.controller.ts` porque allí se consume directamente el cliente gRPC.
- Si cambia la estructura de rutas HTTP, solo se modifican los controladores.
- Si cambia la ubicación de los archivos proto, solo se modifica `proto-resolver.ts`.
- Esto reduce el acoplamiento y hace que cada unidad de código sea mantenible de forma aislada.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"Las entidades de software deben estar abiertas para su extensión pero cerradas para su modificación."*

**Dónde se aplicó:**
- `src/api-gateway/src/app.module.ts` — Módulo raíz.
- `src/api-gateway/src/ubicacion/ubicacion.module.ts` — Módulo de ubicación.
- `src/api-gateway/src/peliculas/peliculas.module.ts` — Módulo de películas.
- `src/api-gateway/src/auth/auth.module.ts` — Módulo de autenticación.

**Cómo se aplicó:**
- El `AppModule` importa módulos independientes. Si se necesita agregar un nuevo microservicio (ej. `compra-boletos-service`), se crea un nuevo módulo NestJS dentro de `src/` y se importa en `AppModule` sin modificar los módulos existentes.
- Cada módulo registra su propio cliente gRPC mediante `ClientsModule.register()`. Nuevos clientes se agregan extendiendo el array del `ClientsModule`, no modificando código existente.

**Por qué se aplicó:**
- El sistema puede crecer agregando nuevos microservicios sin tocar el código de los módulos ya implementados y probados.
- La configuración de cada cliente gRPC está encapsulada en su módulo, lo que permite modificar parámetros (host, puerto, proto) de forma aislada.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa."*

**Dónde se aplicó:**
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Implementa `OnModuleInit`.
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Implementa `OnModuleInit`.

**Cómo se aplicó:**
- Tanto `UbicacionService` como `PeliculasService` implementan la interfaz `OnModuleInit` de NestJS. Al hacerlo, el framework puede invocar `onModuleInit()` en cualquier servicio que implemente esta interfaz sin importar su tipo concreto.
- NestJS trata a todas las clases que implementan `OnModuleInit` de manera intercambiable: las llama durante el ciclo de vida de la aplicación sin distinción.

**Por qué se aplicó:**
- Cualquier nuevo servicio que necesite inicialización asíncrona (ej. conexión gRPC) puede implementar `OnModuleInit` y será tratado de forma polimórfica por NestJS, sin necesidad de modificar el bootstrap de la aplicación.
- Esto garantiza que todos los servicios sigan el mismo contrato de inicialización, mejorando la predecibilidad del sistema.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Interfaz `UbicacionFuncionesGrpc`.
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Interfaz `PeliculasCategoriaGrpc`.
- `src/api-gateway/src/auth/auth.controller.ts` — Interfaz `AuthGrpcService`.

**Cómo se aplicó:**
- Se definieron tres interfaces locales y específicas, cada una con únicamente los métodos gRPC que necesita el consumidor:
  - `UbicacionFuncionesGrpc`: solo `getCiudades`, `getCinesByCiudad`, `getFuncionesByCine`, `getFuncionDetalle`.
  - `PeliculasCategoriaGrpc`: solo `getPeliculas`, `getPeliculasByCategoria`, `getPeliculaById`.
  - `AuthGrpcService`: solo `register`, `login`, `validateToken`, `updateProfile`.
- Ningún servicio depende de una interfaz monolítica con métodos de todos los dominios.

**Por qué se aplicó:**
- Si el microservicio de ubicaciones agrega un nuevo RPC, solo se actualiza la interfaz `UbicacionFuncionesGrpc`; `PeliculasService` y `AuthController` no se ven afectados.
- Cada servicio consume exactamente los métodos que necesita, sin arrastrar dependencias innecesarias.
- Las interfaces son más pequeñas, fáciles de entender y de mockear en pruebas unitarias.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/api-gateway/src/ubicacion/ubicacion.controller.ts` — Dependencia de `UbicacionService`.
- `src/api-gateway/src/peliculas/peliculas.controller.ts` — Dependencia de `PeliculasService`.
- `src/api-gateway/src/ubicacion/ubicacion.service.ts` — Dependencia de `ClientGrpc`.
- `src/api-gateway/src/peliculas/peliculas.service.ts` — Dependencia de `ClientGrpc`.
- `src/api-gateway/src/auth/auth.controller.ts` — Dependencia de `ClientGrpc`.

**Cómo se aplicó:**
- Los controladores reciben sus servicios mediante inyección de dependencias en el constructor (`private readonly ubicacionService: UbicacionService`), sin instanciarlos directamente. NestJS resuelve la dependencia en tiempo de ejecución.
- Los servicios reciben `ClientGrpc` (abstracción de `@nestjs/microservices`) mediante `@Inject('TOKEN')`, no una implementación concreta de gRPC.
- La comunicación gRPC se realiza a través de proxies generados dinámicamente (`client.getService<T>()`), no de stubs concretos acoplados a una librería específica.

**Por qué se aplicó:**
- Si cambian host, puerto o archivo proto de un microservicio gRPC, el cambio se concentra en la configuración del `ClientsModule` de cada módulo. Si se cambiara completamente el transporte, también habría que ajustar la capa que consume `ClientGrpc`, por lo que el documento no asume que ese cambio sea automático.
- Las pruebas unitarias pueden mockear `ClientGrpc` y simular respuestas gRPC sin necesidad de levantar un servidor gRPC real.
- La inyección de dependencias desacopla la creación de objetos de su uso, facilitando el testing y la reconfiguración del sistema.
