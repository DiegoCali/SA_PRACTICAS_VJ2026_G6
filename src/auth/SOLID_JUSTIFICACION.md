# Justificación de Principios SOLID en el Servicio de Autenticación (`src/auth`)

La implementación de este microservicio de autenticación fue diseñada tomando en cuenta estrictamente los principios de diseño SOLID solicitados. A continuación, se detalla de forma explícita cómo cada principio está aplicado en el código fuente actual:

## 1. S - Single Responsibility Principle (Responsabilidad Única)
*“Cada clase, controlador o servicio de backend debe tener una única razón para cambiar.”*

**Aplicación en el código:**
- **`AuthController`**: Su única responsabilidad es recibir peticiones HTTP, mapear las rutas (`/auth/login`, `/auth/register`) y devolver respuestas al cliente. No conoce cómo se encripta una contraseña.
- **`AuthService`**: Contiene exclusivamente la lógica de negocio (por ejemplo, validación de credenciales, encriptación mediante `bcrypt` y firma de tokens JWT).
- **`User` (Entity)**: Su única responsabilidad es representar el esquema de datos en PostgreSQL.
- **`JwtStrategy`**: Su única responsabilidad es extraer y validar la firma de los tokens JWT de las cabeceras HTTP.

## 2. O - Open/Closed Principle (Abierto/Cerrado)
*“El software debe estar abierto para su extensión pero cerrado para su modificación.”*

**Aplicación en el código:**
El sistema de autenticación de NestJS está construido sobre el módulo de Passport. Esto nos permite agregar nuevas estrategias de autenticación (por ejemplo, inicio de sesión con Google OAuth o validación biométrica) simplemente creando una nueva clase en la carpeta `strategies/` que herede de la clase base correspondiente. Estas nuevas reglas y proveedores de autenticación pueden registrarse y funcionar en el `AuthModule` **sin necesidad de modificar el código de las estrategias o controladores ya existentes**, manteniendo el núcleo cerrado a alteraciones.

## 3. L - Liskov Substitution Principle (Sustitución de Liskov)
*“Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa.”*

**Aplicación en el código:**
Nuestra clase `JwtStrategy` hereda y extiende la funcionalidad base de `PassportStrategy(Strategy)`. Al proveer el método `validate()`, estamos respetando el contrato establecido por la clase base de NestJS/Passport. Esto significa que los componentes internos de NestJS (como el decorador `@UseGuards(JwtAuthGuard)`) pueden consumir nuestra clase hija con total normalidad y sin efectos colaterales, sustituyendo a la abstracción base y operando exactamente como el framework lo espera.

## 4. I - Interface Segregation Principle (Segregación de Interfaces)
*“Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan.”*

**Aplicación en el código:**
En la carpeta `dto/` (Data Transfer Objects), en lugar de tener un único y pesado objeto `UserDto` que obligue a manejar datos innecesarios en ciertas rutas, implementamos interfaces específicas para cada requerimiento:
- **`RegisterAuthDto`**: Obliga al cliente a enviar `nombre`, `email` y `contrasena`.
- **`LoginAuthDto`**: Se segrega estrictamente a solo solicitar `email` y `contrasena`.
De esta manera, los controladores y los clientes consumen solo los campos que cada transacción requiere.

## 5. D - Dependency Inversion Principle (Inversión de Dependencias)
*“Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones.”*

**Aplicación en el código:**
El `AuthService` (módulo de alto nivel que maneja la lógica de negocio) **no depende de ninguna clase concreta de conexión a base de datos** (por ejemplo, un cliente nativo de PostgreSQL). En su lugar, depende de la abstracción `Repository<User>` provista por TypeORM, la cual le es inyectada mediante el decorador `@InjectRepository(User)`. 
Si el día de mañana se cambia el motor de base de datos o el manejador subyacente, el `AuthService` no sufre ningún cambio, ya que está acoplado exclusivamente a una abstracción y no a la implementación de bajo nivel de acceso a datos.
