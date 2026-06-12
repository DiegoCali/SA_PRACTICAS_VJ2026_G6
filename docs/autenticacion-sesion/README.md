# Documentación de Caso de Uso Extendido

Esta carpeta corresponde al caso de uso extendido **CDU01 - Módulo de Autenticación y Sesión**.


## Diagramas del módulo

### Diagramas disponibles

- **Casos de Uso**
  - Archivo editable: [autenticacion-sesion-cdu.drawio](./autenticacion-sesion-cdu.drawio)
  - Archivo exportado: [autenticacion-sesion-cdu.svg](./autenticacion-sesion-cdu.svg)
- **Diagrama de Actividades**
  - Archivo editable: [autenticacion-sesion-act.drawio](./autenticacion-sesion-act.drawio)
  - Archivo exportado: [autenticacion-sesion-act.svg](./autenticacion-sesion-act.svg)
- **Diagrama de Secuencias**
  - Archivo editable: [autenticacion-sesion-sec.drawio](./autenticacion-sesion-sec.drawio)
  - Archivo exportado: [autenticacion-sesion-sec.svg](./autenticacion-sesion-sec.svg)
- **Diagrama Entidad-Relación**
  - Archivo editable: [er_cdu01.drawio](./er_cdu01.drawio)
  - Archivo exportado: [er_cdu01.svg](./er_cdu01.svg)

### Diagramas disponibles (CDU016 - Actualizar Perfil)

- **Casos de Uso**
  - Archivo editable: [cdu016-actualizar-perfil-cdu.drawio](./cdu016-actualizar-perfil-cdu.drawio)
  - Archivo exportado: [cdu016-actualizar-perfil-cdu.svg](./cdu016-actualizar-perfil-cdu.svg)
- **Diagrama de Actividades**
  - Archivo editable: [cdu016-actualizar-perfil-act.drawio](./cdu016-actualizar-perfil-act.drawio)
  - Archivo exportado: [cdu016-actualizar-perfil-act.svg](./cdu016-actualizar-perfil-act.svg)
- **Diagrama de Secuencias**
  - Archivo editable: [cdu016-actualizar-perfil-sec.drawio](./cdu016-actualizar-perfil-sec.drawio)
  - Archivo exportado: [cdu016-actualizar-perfil-sec.svg](./cdu016-actualizar-perfil-sec.svg)


## CDU01 - Módulo de Autenticación y Sesión

### Diagrama de Casos de Uso

![Diagrama de Casos de Uso - CDU01 Autenticación y Sesión](./autenticacion-sesion-cdu.svg)

### Diagrama de Actividades

![Diagrama de Actividades - CDU01 Autenticación y Sesión](./autenticacion-sesion-act.svg)

### Diagrama de Secuencias

![Diagrama de Secuencias - CDU01 Autenticación y Sesión](./autenticacion-sesion-sec.svg)

### Diagrama Entidad-Relación

![Diagrama Entidad-Relación - CDU01 Autenticación y Sesión](./er_cdu01.svg)

## CDU016 - Actualizar Perfil

### Diagrama de Casos de Uso

![Diagrama de Casos de Uso - CDU016 Actualizar Perfil](./cdu016-actualizar-perfil-cdu.svg)

### Diagrama de Actividades

![Diagrama de Actividades - CDU016 Actualizar Perfil](./cdu016-actualizar-perfil-act.svg)

### Diagrama de Secuencias

![Diagrama de Secuencias - CDU016 Actualizar Perfil](./cdu016-actualizar-perfil-sec.svg)


---

## Tabla CDU01.1 - Registrar Usuario

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Registrar Usuario |
| **Codigo** | CU-001 |
| **Actores** | Usuario |
| **Descripcion** | Permite a un nuevo usuario crear una cuenta proporcionando su correo electrónico, contraseña y nombre. El sistema valida los datos en el frontend y backend, y persiste la contraseña de forma segura (encriptada) en la base de datos. |
| **Precondiciones** | El usuario no debe poseer una cuenta activa con el mismo correo electrónico.<br>El formulario de registro debe estar accesible. |
| **PostCondiciones** | Se crea un nuevo registro de `Usuario` con la contraseña encriptada.<br>El usuario queda habilitado para iniciar sesión. |
| **Flujo principal** | 1. El Usuario accede al formulario de registro y completa los campos (nombre, correo electrónico, contraseña).<br>2. El frontend valida el formato de los campos (email válido, contraseña con requisitos mínimos).<br>3. El sistema verifica que el correo electrónico no esté registrado previamente.<br>4. El sistema encripta la contraseña (ej. bcrypt).<br>5. El sistema crea el registro del usuario en la base de datos.<br>6. El sistema retorna una confirmación de registro exitoso al Usuario. |
| **Flujo alterno** | **3a. Correo electrónico ya registrado**: El sistema detecta que el email ya existe en la base de datos; muestra un mensaje de error al Usuario indicando que el correo ya está registrado.<br>**2a. Datos inválidos**: El frontend o backend detecta que algún campo no cumple con el formato esperado; el sistema muestra los errores de validación correspondientes al Usuario. |
| **Reglas de negocio** | RN01: El correo electrónico debe ser único por usuario.<br>RN02: La contraseña debe cumplir con los requisitos mínimos de seguridad definidos por el sistema.<br>RN03: La contraseña debe almacenarse siempre encriptada (hash) y nunca en texto plano. |
| **Reglas de calidad** | RC01: La validación de formato debe realizarse tanto en frontend como en backend.<br>RC02: La encriptación debe utilizar un algoritmo seguro (ej. bcrypt). |

---

## Tabla CDU01.2 - Iniciar Sesión

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Iniciar Sesión |
| **Codigo** | CU-002 |
| **Actores** | Usuario  o administrador |
| **Descripcion** | Autentica al usuario  o administrador validando sus credenciales (email y contraseña). Si la validación es exitosa, se emite un token JWT que el usuario  o administrador utilizará para acceder a rutas protegidas del sistema. |
| **Precondiciones** | El usuario debe estar registrado previamente (CU-001).<br>El usuario debe conocer su email y contraseña. |
| **PostCondiciones** | Se genera y retorna un JWT firmado con los claims del usuario (ID, Nombre, Rol).<br>El usuario  o administrador queda autenticado para realizar peticiones a rutas protegidas. |
| **Flujo principal** | 1. El Usuario  o administrador ingresa su correo electrónico y contraseña en el formulario de inicio de sesión.<br>2. El sistema incluye el caso de uso **Validar Credenciales (CU-003)**.<br>3. El sistema incluye el caso de uso **Emitir JWT (CU-004)**.<br>4. El sistema retorna el token JWT al Usuario.<br>5. El frontend almacena el token y lo envía en la cabecera `Authorization: Bearer <token>` en las siguientes peticiones. |
| **Flujo alterno** | **2a. Credenciales inválidas**: La validación de credenciales falla (email no encontrado o contraseña incorrecta); el sistema muestra un mensaje de error "Credenciales inválidas" al Usuario. |
| **Reglas de negocio** | RN01: Solo los usuarios registrados pueden iniciar sesión.<br>RN02: El token JWT debe incluir los claims mínimos: ID, Nombre, Rol.<br>RN03: El token JWT debe tener una fecha de expiración definida. |
| **Reglas de calidad** | RC01: La autenticación debe realizarse de forma segura usando JWT.<br>RC02: El token debe enviarse en la cabecera `Authorization: Bearer <token>` en peticiones subsecuentes. |

---

## Tabla CDU01.3 - Validar Credenciales

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Validar Credenciales |
| **Codigo** | CU-003 |
| **Actores** | Sistema de Autenticación |
| **Descripcion** | Verifica que el par email-contraseña proporcionado corresponda a un usuario registrado y activo en el sistema. Este caso de uso es incluido por **Iniciar Sesión (CU-002)**. |
| **Precondiciones** | Se ha recibido un email y una contraseña desde el flujo de inicio de sesión. |
| **PostCondiciones** | Si es exitoso, se dispone de los datos del usuario para emitir el JWT. |
| **Flujo principal** | 1. El sistema busca el registro del usuario  o administrador por el correo electrónico proporcionado.<br>2. El sistema compara la contraseña ingresada (sin encriptar) contra el hash almacenado en la base de datos.<br>3. El sistema confirma que las credenciales son válidas.<br>4. El sistema retorna los datos del usuario  o administrador (ID, Nombre, Rol) al flujo principal. |
| **Flujo alterno** | **1a. Usuario no encontrado**: No existe un registro con el email proporcionado; el sistema retorna un error de validación.<br>**2a. Contraseña incorrecta**: El hash de la contraseña ingresada no coincide con el almacenado; el sistema retorna un error de validación. |
| **Reglas de negocio** | RN01: La contraseña debe verificarse comparando el hash almacenado, nunca desencriptando.<br>RN02: Solo usuarios con estado activo pueden ser validados. |
| **Reglas de calidad** | RC01: La comparación de contraseñas debe ser segura y resistente a ataques de tiempo.<br>RC02: El sistema no debe revelar si el email existe o no para evitar enumeración de usuarios. |

---

## Tabla CDU01.4 - Emitir JWT

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Emitir JWT |
| **Codigo** | CU-004 |
| **Actores** | Sistema de Autenticación |
| **Descripcion** | Genera y firma un token JWT con los claims esenciales del usuario autenticado (ID, Nombre, Rol) y una fecha de expiración. Este caso de uso es incluido por **Iniciar Sesión (CU-002)**. |
| **Precondiciones** | Las credenciales del usuario han sido validadas exitosamente (CU-003).<br>Se dispone de los datos del usuario (ID, Nombre, Rol). |
| **PostCondiciones** | Se genera un JWT válido y firmado listo para ser entregado al usuario. |
| **Flujo principal** | 1. El sistema construye el payload del JWT con los claims: `id`, `nombre`, `rol`, `iat` (issued at), `exp` (expiration).<br>2. El sistema firma el token utilizando la clave secreta del servidor.<br>3. El sistema retorna el token JWT firmado al flujo principal. |
| **Flujo alterno** | *(No aplica)* |
| **Reglas de negocio** | RN01: El JWT debe incluir los claims obligatorios: `id`, `nombre`, `rol`, `iat`, `exp`.<br>RN02: La clave secreta del servidor debe gestionarse de forma segura.<br>RN03: El tiempo de expiración del token debe ser definido por configuración del sistema. |
| **Reglas de calidad** | RC01: El JWT debe firmarse con un algoritmo seguro (ej. HS256).<br>RC02: El payload no debe incluir información sensible como la contraseña. |

---

## Tabla CDU01.5 - Cerrar Sesión

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Cerrar Sesión |
| **Codigo** | CU-005 |
| **Actores** | Usuario-cliente/Administrador |
| **Descripcion** | Permite al usuario o administrador finalizar su sesión actual, invalidando el token JWT activo para evitar su uso posterior. |
| **Precondiciones** | El usuario o administrador debe haber iniciado sesión previamente y poseer un token JWT válido. |
| **PostCondiciones** | El token JWT queda invalidado.<br>El usuario o administrador debe autenticarse nuevamente para acceder a rutas protegidas. |
| **Flujo principal** | 1. El Usuario o administrador solicita el cierre de sesión desde la interfaz.<br>2. El frontend descarta el token JWT almacenado localmente.<br>3. El sistema (opcional) invalida el token en el servidor (blacklist).<br>4. El sistema confirma que la sesión ha sido cerrada exitosamente.<br>5. El usuario o administrador es redirigido a la pantalla de inicio de sesión. |
| **Flujo alterno** | *(No aplica)* |
| **Reglas de negocio** | RN01: El cierre de sesión debe invalidar el token tanto en frontend como opcionalmente en servidor.<br>RN02: Tras cerrar sesión, el usuario o administrador debe ser redirigido a la pantalla de inicio de sesión. |
| **Reglas de calidad** | RC01: La invalidación del token debe ocurrir de forma inmediata.<br>RC02: El sistema debe soportar una blacklist de tokens para invalidación del lado del servidor. |

---

## Tabla CDU01.6 - Actualizar Perfil

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Actualizar Perfil |
| **Codigo** | CU-006 |
| **Actores** | Usuario |
| **Descripcion** | Permite al usuario autenticado actualizar su información de perfil (nombre, correo electrónico y/o contraseña). Si se envía una nueva contraseña, el sistema valida primero la contraseña actual antes de aplicar los cambios. El backend emite un nuevo JWT con los datos actualizados al completar la operación. |
| **Precondiciones** | El usuario debe haber iniciado sesión y poseer un token JWT válido.<br>El token debe enviarse en la cabecera `Authorization: Bearer <token>`. |
| **PostCondiciones** | Se actualizan los campos del usuario en la base de datos.<br>Se genera y retorna un nuevo JWT con los datos actualizados (id, nombre, email, rol).<br>El frontend reemplaza el token antiguo por el nuevo en localStorage. |
| **Flujo principal** | 1. El Usuario accede al formulario de actualización de perfil y modifica los campos deseados (nombre, email y/o contraseña).<br>2. El frontend envía una petición `PUT /profile` al API Gateway con los datos actualizados y el token JWT en la cabecera `Authorization`.<br>3. El API Gateway reenvía la petición al microservicio de autenticación conservando el token y el body.<br>4. El microservicio valida el token JWT y extrae los claims del usuario.<br>5. Si el usuario envió una nueva contraseña, el microservicio verifica que la contraseña actual proporcionada coincida con el hash almacenado.<br>6. El microservicio actualiza los campos permitidos en la base de datos (nombre, email y/o hash de contraseña).<br>7. El microservicio genera un nuevo JWT con los claims actualizados (id, nombre, email, rol).<br>8. El microservicio retorna el nuevo token JWT al API Gateway.<br>9. El API Gateway retorna el nuevo token al frontend.<br>10. El frontend reemplaza el token almacenado en localStorage con el nuevo JWT. |
| **Flujo alterno** | **5a. Contraseña actual incorrecta**: Si el usuario envía una nueva contraseña pero la contraseña actual no coincide con el hash almacenado, el sistema retorna un error 401 "Contraseña actual incorrecta".<br>**6a. Email duplicado**: Si el nuevo email ya está registrado por otro usuario, el sistema retorna un error 409 "El correo electrónico ya está en uso".<br>**4a. Token inválido o expirado**: Si el token JWT no es válido o ha expirado, el sistema retorna un error 401 "No autorizado". |
| **Reglas de negocio** | RN01: Para cambiar la contraseña, el usuario debe proporcionar la contraseña actual.<br>RN02: El correo electrónico debe ser único en el sistema.<br>RN03: El nuevo JWT debe incluir los claims actualizados: `id`, `nombre`, `email`, `rol`.<br>RN04: El nombre y el email pueden actualizarse sin necesidad de cambiar la contraseña. |
| **Reglas de calidad** | RC01: La contraseña actual debe verificarse contra el hash almacenado antes de permitir el cambio.<br>RC02: El token JWT debe reemplazarse automáticamente en el frontend tras una actualización exitosa.<br>RC03: Los campos opcionales deben validarse individualmente; solo se actualizan los campos enviados. |
