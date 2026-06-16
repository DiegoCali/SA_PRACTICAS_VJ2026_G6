# Justificación de Principios SOLID — Servicio de Administración (`src/admin-service`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase, controlador o servicio de backend debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/admin-service/src/admin/admin.controller.ts` — Controlador gRPC.
- `src/admin-service/src/admin/admin.service.ts` — Lógica de negocio.
- `src/admin-service/src/admin/entities/cine.entity.ts` — Entidad de base de datos (Cine).
- `src/admin-service/src/admin/entities/sala.entity.ts` — Entidad de base de datos (Sala).
- `src/admin-service/src/admin/entities/funcion.entity.ts` — Entidad de base de datos (Función).
- `src/admin-service/src/schema-init.service.ts` — Inicialización de esquema.

![alt text](img/image.png)

**Cómo se aplicó:**
- **`AdminController`**: Su responsabilidad es recibir peticiones gRPC, mapear los métodos (`GetAllCines`, `CreateCine`, `UpdateCine`, `DeleteCine`, `GetAllSalas`, `CreateSala`, `UpdateSala`, `DeleteSala`, `GetAllFunciones`, `CreateFuncion`, `UpdateFuncion`, `DeleteFuncion`) y devolver respuestas. También se encarga de convertir el campo `horario` (objeto `Date`) a ISO string para la serialización gRPC. La lógica de negocio se delega a `AdminService`.
- **`AdminService`**: Contiene exclusivamente la lógica de negocio (CRUD de cines, salas y funciones, borrado en cascada manual, asignación de valores por defecto como precio=55, formato='2D', idioma='ESP').
- **`Cine` (Entity)**: Su única responsabilidad es representar el esquema de la tabla `cine` en PostgreSQL (id, nombre, direccion, ciudad_id, activo).
- **`Sala` (Entity)**: Su única responsabilidad es representar el esquema de la tabla `sala` (id, nombre, capacidad, filas, asientos_por_fila, cine_id).
- **`Funcion` (Entity)**: Su única responsabilidad es representar el esquema de la tabla `funcion` (id, sala_id, pelicula_id, horario, asientos_disponibles, precio, formato, idioma, activa).
- **`SchemaInitService`**: Su única responsabilidad es ejecutar migraciones de esquema al iniciar la aplicación (añadir columnas `precio`, `formato`, `idioma` a la tabla `funcion` si no existen).

**Por qué se aplicó:**
- Si cambia la lógica de borrado en cascada (ej. agregar soft-delete en lugar de borrado físico), solo se modifica `AdminService`; el controlador y las entidades no se ven afectados.
- Si cambia el esquema de la tabla `cine` (ej. agregar columna `telefono`), solo se modifica la entidad `Cine`; la lógica de negocio permanece intacta.
- Cada clase tiene un motivo claro y acotado para cambiar, lo que reduce el riesgo de efectos colaterales.

**Aplicación al flujo CSV:**
- La lectura y validación del archivo se separa en un servicio especializado, por ejemplo `CsvPeliculaImportService`.
- La persistencia de películas se mantiene en el servicio dueño del catálogo.
- El controlador administrativo recibe la solicitud, valida rol y delega la importación.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"El software debe estar abierto para su extensión pero cerrado para su modificación."*

**Dónde se aplicó:**
- `src/admin-service/src/admin/admin.module.ts` — Registro de módulos y repositorios.
- `src/admin-service/src/utils/proto-resolver.ts` — Resolución de rutas de archivos proto.
![alt text](img/image-1.png)

**Cómo se aplicó:**
- El módulo `AdminModule` importa `TypeOrmModule.forFeature([Cine, Sala, Funcion])`, lo que permite agregar nuevas entidades simplemente añadiéndolas al arreglo y creando su controlador/servicio correspondiente, **sin modificar las implementaciones existentes**.
- El sistema de resolución de proto (`proto-resolver.ts`) busca el archivo `.proto` en múltiples rutas candidatas. Si se agrega una nueva ubicación para el proto, solo se añade una nueva ruta candidata al arreglo, sin alterar la lógica existente.

**Por qué se aplicó:**
- El módulo puede incorporar nuevas entidades de negocio en el futuro (ej. `Pelicula`, `Promocion`) sin riesgos de regresión en el CRUD de cines, salas o funciones.
- El núcleo cerrado (TypeOrmModule, AdminModule) permanece estable; la extensión se logra mediante nuevos módulos o entidades.

**Aplicación al flujo CSV:**
- El caso de uso de importación se incorpora como método/controlador separado de cines, salas y funciones.
- Los validadores de columnas y categorías se mantienen como componentes extensibles para permitir nuevos formatos sin reescribir el flujo completo.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa."*

**Dónde se aplicó:**
- `src/admin-service/src/admin/entities/cine.entity.ts` — Extiende implícitamente `BaseEntity` de TypeORM.
- `src/admin-service/src/admin/entities/sala.entity.ts` — Extiende implícitamente `BaseEntity` de TypeORM.
- `src/admin-service/src/admin/entities/funcion.entity.ts` — Extiende implícitamente `BaseEntity` de TypeORM.
![alt text](img/image-2.png)
**Cómo se aplicó:**
- Cada entidad (`Cine`, `Sala`, `Funcion`) es tratada por TypeORM de forma intercambiable como un `Repository<T>` genérico. `AdminService` inyecta `Repository<Cine>`, `Repository<Sala>` y `Repository<Funcion>`, y TypeORM las maneja con el mismo conjunto de métodos (`find`, `create`, `save`, `update`, `delete`, `findOneBy`) sin importar la entidad concreta.
- Si se crea una nueva entidad (ej. `Promocion`) y se registra en el módulo, TypeORM la tratará de forma intercambiable con las existentes, permitiendo usar el mismo patrón de repositorio sin alterar el comportamiento del programa.

**Por qué se aplicó:**
- Cualquier entidad que se registre en `TypeOrmModule.forFeature()` será tratada por TypeORM de manera uniforme, permitiendo reutilizar los mismos patrones del servicio.
- El comportamiento de TypeORM no se ve alterado por la implementación específica de cada entidad hija.

**Aplicación al flujo CSV:**
- Los parsers de archivos importables comparten un contrato común para que puedan sustituirse sin cambiar el flujo de importación.
- El resultado de importación conserva una estructura uniforme: registros procesados, registros aceptados y errores.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/admin-service/src/admin/admin.controller.ts` — Métodos gRPC segregados por dominio.
- `src/admin-service/src/admin/admin.service.ts` — Métodos CRUD segregados por entidad.
![alt text](img/image-3.png)
**Cómo se aplicó:**
- En lugar de tener un único método `handleEntity` que maneje todas las operaciones de todas las entidades, se implementaron métodos específicos para cada dominio:
  - **Cines**: `getAllCines`, `createCine`, `updateCine`, `deleteCine` — solo reciben los datos necesarios para operar sobre cines.
  - **Salas**: `getAllSalas`, `createSala`, `updateSala`, `deleteSala` — solo reciben los datos necesarios para operar sobre salas.
  - **Funciones**: `getAllFunciones`, `createFuncion`, `updateFuncion`, `deleteFuncion` — solo reciben los datos necesarios para operar sobre funciones.
- Cada método en `AdminService` recibe únicamente los campos que necesita: `createCine` recibe `{ nombre, direccion, ciudad_id }`; `createSala` recibe `{ nombre, capacidad, cine_id }`; `createFuncion` recibe `{ sala_id, pelicula_id, horario, precio?, formato?, idioma? }`.

**Por qué se aplicó:**
- El cliente de cines no necesita conocer ni enviar los datos de salas o funciones, y viceversa.
- Si se agrega un nuevo campo a la creación de cines (ej. `telefono`), solo se modifica `createCine` en el controlador y servicio; los métodos de salas y funciones permanecen intactos.
- Las interfaces pequeñas y específicas (métodos gRPC segregados) son más fáciles de mantener, documentar y depurar.

**Aplicación al flujo CSV:**
- La carga CSV expone una interfaz propia, por ejemplo `importPeliculasCsv`, separada de `createCine`, `createSala` y `createFuncion`.
- El cliente que importa películas no depende de métodos administrativos que gestionan infraestructura física del cine.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/admin-service/src/admin/admin.service.ts` — Dependencia de `Repository<Cine>`, `Repository<Sala>` y `Repository<Funcion>`.
- `src/admin-service/src/admin/admin.controller.ts` — Dependencia de `AdminService`.
![alt text](img/image-4.png)
**Cómo se aplicó:**
- `AdminService` (módulo de alto nivel que maneja la lógica de negocio) **no depende de ninguna clase concreta de conexión a base de datos** (ej. un cliente nativo de PostgreSQL). En su lugar, depende de las abstracciones `Repository<Cine>`, `Repository<Sala>` y `Repository<Funcion>` provistas por TypeORM, inyectadas mediante `@InjectRepository()`.
- `AdminController` depende de `AdminService` a través de inyección en el constructor, sin instanciarlo directamente.
- `SchemaInitService` depende de `DataSource` (abstracción de TypeORM), no de una conexión concreta.

**Por qué se aplicó:**
- Si se cambia la configuración de base de datos manteniendo TypeORM como capa de acceso, `AdminService` no requiere cambios porque depende de `Repository<T>` y no de una conexión PostgreSQL instanciada manualmente.
- Si se cambia la configuración de los valores por defecto (precio, formato, idioma), solo se modifica el servicio; el controlador y las entidades permanecen estables.
- Las pruebas unitarias pueden mockear `Repository<Cine>`, `Repository<Sala>` y `Repository<Funcion>` fácilmente para probar `AdminService` sin necesidad de base de datos real.

**Aplicación al flujo CSV:**
- El importador depende de abstracciones de parser, validador y repositorio/cliente de películas, evitando mezclar lectura de archivo con persistencia.
- Las pruebas pueden mockear el parser CSV y el repositorio o cliente gRPC de películas para validar errores sin depender de archivos reales ni base de datos.
