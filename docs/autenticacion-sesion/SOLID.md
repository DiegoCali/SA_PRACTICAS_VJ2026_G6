# Justificación de Principios SOLID — Servicio de Autenticación (`src/auth`)

## 1. S — Single Responsibility Principle (Responsabilidad Única)

*"Cada clase, controlador o servicio de backend debe tener una única razón para cambiar."*

**Dónde se aplicó:**
- `src/auth/src/auth/auth.controller.ts` — Controlador gRPC.
![alt text](./img/image.png)
- `src/auth/src/auth/auth.service.ts` — Lógica de negocio.
![alt text](./img/image-1.png)
- `src/auth/src/user.entity.ts` — Entidad de base de datos.
![alt text](./img/image-2.png)
- `src/auth/src/auth/strategies/jwt.strategy.ts` — Estrategia JWT.
![alt text](./img/image-3.png)
- `src/auth/src/auth/guards/jwt-auth.guard.ts` — Guardia de autenticación.

**Cómo se aplicó:**
- **`AuthController`**: Su responsabilidad es recibir peticiones gRPC, mapear los métodos (`Register`, `Login`, `ValidateToken`, `UpdateProfile`) y devolver respuestas. La lógica de registro, login y actualización se delega a `AuthService`; la validación puntual del token se realiza con `JwtService` dentro del método `validateToken`.
- **`AuthService`**: Contiene exclusivamente la lógica de negocio (validación de credenciales, encriptación mediante `bcrypt` y firma de tokens JWT).
- **`User` (Entity)**: Su única responsabilidad es representar el esquema de datos en PostgreSQL.
- **`JwtStrategy`**: Su única responsabilidad es extraer y validar la firma de los tokens JWT de las cabeceras HTTP.
- **`JwtAuthGuard`**: Su única responsabilidad es activar la estrategia JWT de Passport.

**Por qué se aplicó:**
- Si cambia la lógica de encriptación (ej. migrar de `bcrypt` a `argon2`), solo se modifica `AuthService`; el controlador y la entidad no se ven afectados.
- Si cambia el esquema de la tabla `User`, solo se modifica la entidad; la lógica de negocio permanece intacta.
- Cada clase tiene un motivo claro y acotado para cambiar, lo que reduce el riesgo de efectos colaterales.

## 2. O — Open/Closed Principle (Abierto/Cerrado)

*"El software debe estar abierto para su extensión pero cerrado para su modificación."*

**Dónde se aplicó:**
- `src/auth/src/auth/auth.module.ts` — Registro de módulos.
![alt text](./img/image-4.png)
- `src/auth/src/auth/strategies/jwt.strategy.ts` — Estrategia Passport.
![alt text](./img/image-5.png)
- `src/auth/src/auth/guards/jwt-auth.guard.ts` — Guardia reutilizable.
![alt text](./img/image-6.png)

**Cómo se aplicó:**
- El sistema de autenticación de NestJS está construido sobre Passport. Esto permite agregar nuevas estrategias de autenticación (ej. Google OAuth, inicio biométrico) simplemente creando una nueva clase en `strategies/` que herede de `PassportStrategy` y registrándola en `AuthModule`, **sin modificar las estrategias existentes**.
- El `JwtAuthGuard` extiende `AuthGuard('jwt')` de Passport. Nuevos guards pueden crearse de la misma forma sin alterar el guard existente.

**Por qué se aplicó:**
- El sistema puede incorporar múltiples métodos de autenticación en el futuro sin riesgos de regresión.
- El núcleo cerrado (PassportModule y JwtModule) permanece estable; la extensión se logra mediante nuevas clases hijas.

## 3. L — Liskov Substitution Principle (Sustitución de Liskov)

*"Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa."*

**Dónde se aplicó:**
- `src/auth/src/auth/strategies/jwt.strategy.ts` — Hereda de `PassportStrategy(Strategy)`.
![alt text](./img/image-7.png)

**Cómo se aplicó:**
- `JwtStrategy` extiende `PassportStrategy(Strategy)` e implementa el método `validate(payload)`. NestJS/Passport trata a cualquier clase que extienda `PassportStrategy` como una estrategia válida, sin importar el tipo concreto.
- Si el guard `JwtAuthGuard` se aplica con `@UseGuards()`, Passport consume la estrategia hija con normalidad, sustituyendo a la abstracción base y operando exactamente como el framework lo espera.

**Por qué se aplicó:**
- Si se crea una `GoogleStrategy` que también extienda `PassportStrategy`, NestJS la tratará de forma intercambiable con `JwtStrategy`, permitiendo combinar múltiples estrategias sin alterar el flujo de autenticación.
- El comportamiento del framework no se ve alterado por la implementación específica de la estrategia hija.

## 4. I — Interface Segregation Principle (Segregación de Interfaces)

*"Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan."*

**Dónde se aplicó:**
- `src/auth/src/auth/dto/register-auth.dto.ts` — DTO de registro.
![alt text](./img/image-8.png)
- `src/auth/src/auth/dto/login-auth.dto.ts` — DTO de inicio de sesión.
![alt text](./img/image-9.png)
- `src/auth/src/auth/dto/update-profile.dto.ts` — DTO de actualización de perfil.
![alt text](./img/image-10.png)

**Cómo se aplicó:**
- En lugar de tener un único objeto `UserDto` que obligue a manejar datos innecesarios en ciertas rutas, se implementaron DTOs específicos para cada requerimiento:
  - `RegisterAuthDto`: `nombre`, `email`, `contrasena` (todos obligatorios).
  - `LoginAuthDto`: solo `email`, `contrasena` (segregado para inicio de sesión).
  - `UpdateProfileDto`: todos los campos opcionales (`@IsOptional()`), diseñado exclusivamente para actualización de perfil.
- Cada DTO usa decoradores `class-validator` precisos (`@IsEmail()`, `@MinLength(8)`, etc.) para validar solo lo necesario.

**Por qué se aplicó:**
- El cliente de registro no necesita enviar ni conocer los campos de actualización de perfil, y viceversa.
- Si se agrega un nuevo campo al registro (ej. `telefono`), solo se modifica `RegisterAuthDto`; `LoginAuthDto` y `UpdateProfileDto` permanecen intactos.
- Las interfaces pequeñas y específicas son más fáciles de validar, documentar y mantener.

## 5. D — Dependency Inversion Principle (Inversión de Dependencias)

*"Los módulos de alto nivel no deben depender de módulos de bajo nivel; ambos deben depender de abstracciones."*

**Dónde se aplicó:**
- `src/auth/src/auth/auth.service.ts` — Dependencia de `Repository<User>` y `JwtService`.
![alt text](./img/image-11.png)
**Cómo se aplicó:**
- `AuthService` (módulo de alto nivel que maneja la lógica de negocio) **no depende de ninguna clase concreta de conexión a base de datos** (ej. un cliente nativo de PostgreSQL). En su lugar, depende de la abstracción `Repository<User>` provista por TypeORM, inyectada mediante `@InjectRepository(User)`.
- De igual forma, `AuthService` depende de `JwtService` (abstracción de `@nestjs/jwt`), no de una implementación concreta de generación de tokens JWT.
- `AuthController` depende de `AuthService` y `JwtService` a través de inyección en el constructor, sin instanciarlos directamente.

**Por qué se aplicó:**
- Si se cambia la configuracion de base de datos manteniendo TypeORM como capa de acceso, `AuthService` no requiere cambios porque depende de `Repository<User>` y no de una conexion PostgreSQL instanciada manualmente. Si se migrara a otro ORM como Prisma, si seria necesario adaptar esta dependencia.
- Si se cambia la librería de JWT o la configuración de firma, solo se modifica el módulo correspondiente; `AuthService` permanece estable.
- Las pruebas unitarias pueden mockear `Repository<User>` y `JwtService` fácilmente para probar `AuthService` sin necesidad de base de datos real ni servidor.
