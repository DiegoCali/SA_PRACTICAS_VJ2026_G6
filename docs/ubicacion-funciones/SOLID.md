# Justificación de Principios SOLID — Servicio de Ubicación y Funciones (`src/ubicacion-funciones-service`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase o módulo debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/ubicacion-funciones-service/src/ciudad/ciudad.service.ts` — Servicio de ciudades.
![alt text](./img/image.png)
- `src/ubicacion-funciones-service/src/cine/cine.service.ts` — Servicio de cines.
![alt text](./img/image-1.png)
- `src/ubicacion-funciones-service/src/funcion/funcion.service.ts` — Servicio de funciones.
![alt text](./img/image-2.png)
- `src/ubicacion-funciones-service/src/ciudad/entities/ciudad.entity.ts` — Entidad Ciudad.
![alt text](./img/image-3.png)
- `src/ubicacion-funciones-service/src/cine/entities/cine.entity.ts` — Entidad Cine.
![alt text](./img/image-4.png)
- `src/ubicacion-funciones-service/src/sala/entities/sala.entity.ts` — Entidad Sala.
![alt text](./img/image-5.png)
- `src/ubicacion-funciones-service/src/funcion/entities/funcion.entity.ts` — Entidad Función.
![alt text](./img/image-6.png)
- `src/ubicacion-funciones-service/src/ubicacion-funciones.controller.ts` — Controlador gRPC.
![alt text](./img/image-7.png)
- `src/ubicacion-funciones-service/src/utils/proto-resolver.ts` — Utilidad de resolución de protos.
![alt text](./img/image-8.png)

**Cómo se aplicó:**
- Cada entidad de dominio tiene su propio módulo, servicio y archivo de entidad:
  - `CiudadService` solo consulta ciudades activas (`findActivas()`).
  - `CineService` solo consulta cines por ciudad y cuenta funciones próximas.
  - `FuncionService` solo consulta funciones y enriquece datos con gRPC hacia `peliculas-categoria-service`.
- El controlador `UbicacionFuncionesController` solo mapea métodos gRPC a servicios; no contiene lógica de negocio ni de base de datos.
- `proto-resolver.ts` solo resuelve rutas de archivos proto.

**Por qué se aplicó:**
- Si cambia la lógica de consulta de ciudades (ej. agregar filtro por país), solo se modifica `CiudadService`; `CineService` y `FuncionService` no se ven afectados.
- Si cambia la estructura de la tabla `sala`, el primer punto de ajuste es `SalaEntity` y las consultas que dependan directamente de los campos modificados. La separación de entidad y servicio evita que ese cambio se disperse por todo el proyecto.
- Cada servicio tiene una responsabilidad claramente acotada, lo que facilita el mantenimiento y reduce el riesgo de regresiones.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"Las entidades de software deben estar abiertas para su extensión pero cerradas para su modificación."*

**Dónde se aplicó:**
- `src/ubicacion-funciones-service/src/app.module.ts` — Módulo raíz.
![alt text](./img/image-9.png)
- `src/ubicacion-funciones-service/src/funcion/funcion.module.ts` — Módulo de funciones con cliente gRPC.
![alt text](./img/image-10.png)

**Cómo se aplicó:**
- El `AppModule` importa módulos independientes (`CiudadModule`, `CineModule`, `FuncionModule`). Para agregar un nuevo módulo (ej. `SalaModule` con operaciones CRUD de salas), se crea el módulo y se importa en `AppModule` sin modificar los módulos existentes.
- `FuncionModule` registra un cliente gRPC para `PELICULAS_CATEGORIA_SERVICE`. Si se necesita consumir otro microservicio, se agrega una nueva entrada en `ClientsModule.register()` sin alterar el cliente existente.

**Por qué se aplicó:**
- El dominio de ubicación y funciones puede expandirse con nuevas funcionalidades (ej. gestión de salas, promociones por cine) sin modificar el código ya implementado y probado.
- La arquitectura de módulos de NestJS facilita la extensión horizontal: cada nueva capacidad es un módulo nuevo, no una modificación de los existentes.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa."*

**Dónde se aplicó:**
- `src/ubicacion-funciones-service/src/funcion/funcion.service.ts` — Implementa `OnModuleInit`.
![alt text](./img/image-11.png)

**Cómo se aplicó:**
- `FuncionService` implementa la interfaz `OnModuleInit` de NestJS para inicializar el cliente gRPC. NestJS trata a todos los servicios que implementan `OnModuleInit` de forma polimórfica: los invoca durante el ciclo de vida de la aplicación sin importar su tipo específico.
- La inicialización del cliente gRPC queda acoplada al contrato de ciclo de vida del framework (`OnModuleInit`), no a una llamada manual desde el bootstrap.

**Por qué se aplicó:**
- Cualquier nuevo servicio que requiera inicialización asíncrona (ej. conexión a Redis, cliente gRPC adicional) puede implementar `OnModuleInit` y será tratado de forma consistente por NestJS.
- Esto mantiene el comportamiento esperado por NestJS: el servicio puede sustituir a cualquier otro provider inicializable dentro del ciclo de vida del framework sin requerir tratamiento especial.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/ubicacion-funciones-service/src/cine/dto/get-cines-by-ciudad.dto.ts` — DTO específico.
![alt text](./img/image-12.png)
- `src/ubicacion-funciones-service/src/funcion/dto/get-funciones-by-cine.dto.ts` — DTO específico.
![alt text](./img/image-13.png)
- `src/ubicacion-funciones-service/src/funcion/dto/get-funcion-detalle.dto.ts` — DTO específico.
![alt text](./img/image-14.png)
- `src/ubicacion-funciones-service/src/funcion/funcion.service.ts` — Interfaz gRPC `PeliculasCategoriaGrpc`.
![alt text](./img/image-15.png)
- `src/ubicacion-funciones-service/src/ubicacion-funciones.controller.ts` — Métodos gRPC segregados.
![alt text](./img/image-16.png)

**Cómo se aplicó:**
- Cada operación gRPC tiene su propio DTO de entrada con exactamente los campos necesarios:
  - `GetCinesByCiudadDto`: solo `ciudad_id`.
  - `GetFuncionesByCineDto`: `cine_id`, más `fecha` y `tipo` opcionales.
  - `GetFuncionDetalleDto`: solo `funcion_id`.
- La interfaz gRPC `PeliculasCategoriaGrpc` definida en `FuncionService` contiene únicamente `getPeliculaById()`, que es el único método que `FuncionService` necesita del servicio de películas.
- El controlador expone 4 métodos gRPC separados en lugar de un método monolítico con un gran objeto de request.

**Por qué se aplicó:**
- Los consumidores de cada endpoint solo envían y reciben los datos que necesitan, sin campos superfluos.
- Si se modifica la consulta de detalle de función (ej. agregar `precio`), solo cambia `GetFuncionDetalleDto`; los otros DTOs no se ven afectados.
- `FuncionService` depende de una interfaz mínima de `PeliculasCategoriaGrpc` con un solo método, lo que facilita el mockeo en pruebas y reduce el acoplamiento.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/ubicacion-funciones-service/src/ciudad/ciudad.service.ts` — Dependencia de `Repository<Ciudad>`.
![alt text](./img/image-17.png)
- `src/ubicacion-funciones-service/src/cine/cine.service.ts` — Dependencia de `Repository<Cine>` y `Repository<Funcion>`.
![alt text](./img/image-18.png)
- `src/ubicacion-funciones-service/src/funcion/funcion.service.ts` — Dependencia de `Repository<Funcion>` y `ClientGrpc`.
![alt text](./img/image-19.png)
- `src/ubicacion-funciones-service/src/ubicacion-funciones.controller.ts` — Dependencias de servicios inyectadas.
![alt text](./img/image-20.png)
**Cómo se aplicó:**
- Todos los servicios reciben sus dependencias mediante inyección en el constructor, sin instanciar nada directamente:
  - `CiudadService` recibe `Repository<Ciudad>` (abstracción de TypeORM).
  - `CineService` recibe `Repository<Cine>` y `Repository<Funcion>`.
  - `FuncionService` recibe `Repository<Funcion>` y `ClientGrpc` (abstracción de `@nestjs/microservices`).
- El controlador recibe `CiudadService`, `CineService` y `FuncionService` por inyección de dependencias, no por instanciación directa.
- `FuncionModule` configura el cliente gRPC mediante `ClientsModule.register()`, abstraiendo la creación del transporte.

**Por qué se aplicó:**
- Si se cambia la configuracion de base de datos manteniendo TypeORM, los servicios no requieren modificaciones porque dependen de `Repository<T>` y no de conexiones PostgreSQL instanciadas manualmente. Si se migrara a otro ORM, si habria que adaptar la capa de repositorios.
- Si se cambia la URL o el puerto del servicio de películas, solo se modifica la configuración en `FuncionModule`; `FuncionService` no necesita cambios.
- Las pruebas unitarias pueden mockear `Repository<T>` y `ClientGrpc` para probar cada servicio de forma aislada, sin base de datos real ni servidor gRPC.
- La inyección de dependencias desacopla la creación de objetos de su uso, facilitando la reconfiguración y el testing.
