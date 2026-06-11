# Documentación de Caso de Uso Extendido

Esta carpeta corresponde al caso de uso extendido **CDU06 - Módulo de Administracion**.


## Diagramas del módulo

### Diagramas disponibles - Gestion de Cines y Salas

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

  ### Diagramas disponibles - Gestion de Funciones y Horarios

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

## CDU06 - Gestion de Cines y Salas
![Diagrama de Casos de Uso - CDU06 - Gestion de Cines y Salas](./GescionCines_CDU.svg)

### Tabla CDU06.1 - Gestión de Cines

| Campo | Detalle |
|-------|---------|
| **Nombre** | Gestión de Cines |
| **Código** | CDU03.1 |
| **Actores** | Administrador |
| **Descripción** | El administrador puede realizar operaciones CRUD (Crear, Leer, Actualizar, Eliminar) sobre los cines del sistema. La eliminación de un cine elimina en cascada sus salas y funciones. |
| **Precondiciones** | El usuario está autenticado con rol 'admin'. El token JWT es válido. |
| **PostCondiciones** | Dependiendo de la operación:<br>- **Listar**: Muestra todos los cines existentes.<br>- **Crear**: Nuevo cine registrado en la BD.<br>- **Actualizar**: Cine modificado.<br>- **Eliminar**: Cine eliminado junto con sus salas y funciones. |
| **Flujo principal - Listar** | 1. El administrador accede a "Gestión de Cines".<br>2. El frontend llama a `GetAllCines` vía gRPC.<br>3. El AdminService ejecuta `cineRepository.find()`.<br>4. Se muestra la lista de cines. |
| **Flujo principal - Crear** | 1. El administrador ingresa nombre, dirección y ciudad_id.<br>2. El frontend llama a `CreateCine` vía gRPC.<br>3. El AdminService ejecuta `cineRepository.create()` y `save()`.<br>4. Se retorna el cine creado. |
| **Flujo principal - Actualizar** | 1. El administrador selecciona un cine y modifica campos.<br>2. El frontend llama a `UpdateCine` vía gRPC.<br>3. El AdminService ejecuta `cineRepository.update()` y `findOneBy()`.<br>4. Se retorna el cine actualizado. |
| **Flujo principal - Eliminar** | 1. El administrador confirma eliminación.<br>2. El frontend llama a `DeleteCine` vía gRPC.<br>3. El AdminService busca salas del cine.<br>4. Elimina funciones de esas salas.<br>5. Elimina las salas.<br>6. Elimina el cine.<br>7. Retorna mensaje de éxito. |
| **Flujo alterno** | **A1 - Cine no encontrado**: En actualizar/eliminar, si `result.affected` es 0, retorna error "Cine no encontrado". |
| **Reglas de negocio** | RN01: El nombre, dirección y ciudad_id se guardan tal como se reciben.<br>RN02: Al eliminar un cine, se eliminan sus salas y funciones asociadas.<br>RN03: El campo `activo` tiene valor por defecto `true`. |
| **Reglas de calidad** | RC01: Todas las operaciones requieren token JWT con rol 'admin'.<br>RC02: La eliminación en cascada se maneja en el servicio, no en la BD. |

---
### Tabla CDU06.2 - Gestión de Salas

| Campo | Detalle |
|-------|---------|
| **Nombre** | Gestión de Salas |
| **Código** | CDU03.2 |
| **Actores** | Administrador |
| **Descripción** | El administrador puede realizar operaciones CRUD sobre las salas. Cada sala pertenece a un cine específico. La eliminación de una sala elimina sus funciones asociadas. |
| **Precondiciones** | El usuario está autenticado con rol 'admin'. El token JWT es válido. |
| **PostCondiciones** | Dependiendo de la operación:<br>- **Listar**: Muestra todas las salas existentes.<br>- **Crear**: Nueva sala asociada a un cine.<br>- **Actualizar**: Sala modificada.<br>- **Eliminar**: Sala eliminada junto con sus funciones. |
| **Flujo principal - Listar** | 1. El administrador accede a "Gestión de Salas".<br>2. El frontend llama a `GetAllSalas` vía gRPC.<br>3. El AdminService ejecuta `salaRepository.find()`.<br>4. Se muestra la lista de salas. |
| **Flujo principal - Crear** | 1. El administrador ingresa nombre, capacidad y cine_id.<br>2. El frontend llama a `CreateSala` vía gRPC.<br>3. El AdminService ejecuta `salaRepository.create()` y `save()`.<br>4. Se retorna la sala creada. |
| **Flujo principal - Actualizar** | 1. El administrador selecciona una sala y modifica campos.<br>2. El frontend llama a `UpdateSala` vía gRPC.<br>3. El AdminService ejecuta `salaRepository.update()` y `findOneBy()`.<br>4. Se retorna la sala actualizada. |
| **Flujo principal - Eliminar** | 1. El administrador confirma eliminación.<br>2. El frontend llama a `DeleteSala` vía gRPC.<br>3. El AdminService elimina funciones de esa sala.<br>4. Elimina la sala.<br>5. Retorna mensaje de éxito. |
| **Flujo alterno** | **A1 - Sala no encontrada**: En actualizar/eliminar, si `result.affected` es 0, retorna error "Sala no encontrada". |
| **Reglas de negocio** | RN01: El nombre, capacidad y cine_id se guardan tal como se reciben.<br>RN02: Al eliminar una sala, se eliminan sus funciones asociadas.<br>RN03: No hay validación de que el cine_id exista en la BD. |
| **Reglas de calidad** | RC01: Todas las operaciones requieren token JWT con rol 'admin'.<br>RC02: La eliminación de funciones se hace antes de eliminar la sala. |

## CDU07 - Gestion de Funciones y Horarios
![Diagrama de Casos de Uso - CDU07 - Gestion de Funciones y Horarios](./7-Funciones_CDU.svg)

### Tabla CDU07.1 - Gestión de Horarios y Funciones

| Campo | Detalle |
|-------|---------|
| **Nombre** | Gestión de Horarios y Funciones |
| **Código** | CDU04 |
| **Actores** | Administrador |
| **Descripción** | El administrador puede realizar operaciones CRUD sobre las funciones. Se guardan valores por defecto para precio, formato e idioma si no se proporcionan. |
| **Precondiciones** | El usuario está autenticado con rol 'admin'. El token JWT es válido. |
| **PostCondiciones** | Dependiendo de la operación:<br>- **Listar**: Muestra todas las funciones con horario en formato ISO.<br>- **Crear**: Nueva función con valores por defecto.<br>- **Actualizar**: Función modificada.<br>- **Eliminar**: Función eliminada. |
| **Flujo principal - Listar** | 1. El administrador accede a "Gestión de Funciones".<br>2. El frontend llama a `GetAllFunciones` vía gRPC.<br>3. El AdminService ejecuta `funcionRepository.find()`.<br>4. Convierte cada horario a ISO string.<br>5. Se muestra la lista de funciones. |
| **Flujo principal - Crear** | 1. El administrador ingresa sala_id, pelicula_id, horario.<br>2. Opcionalmente ingresa precio, formato, idioma.<br>3. El frontend llama a `CreateFuncion` vía gRPC.<br>4. El AdminService convierte horario a Date.<br>5. Aplica defaults: precio=55, formato='2D', idioma='ESP'.<br>6. Ejecuta `funcionRepository.create()` y `save()`.<br>7. Convierte horario a ISO y retorna. |
| **Flujo principal - Actualizar** | 1. El administrador selecciona una función y modifica campos.<br>2. El frontend llama a `UpdateFuncion` vía gRPC.<br>3. El AdminService convierte horario a Date.<br>4. Ejecuta `funcionRepository.update()` y `findOneBy()`.<br>5. Convierte horario a ISO y retorna. |
| **Flujo principal - Eliminar** | 1. El administrador confirma eliminación.<br>2. El frontend llama a `DeleteFuncion` vía gRPC.<br>3. El AdminService ejecuta `funcionRepository.delete()`.<br>4. Retorna mensaje de éxito. |
| **Flujo alterno** | **A1 - Función no encontrada**: En actualizar/eliminar, si `result.affected` es 0, retorna error "Función no encontrada". |
| **Reglas de negocio** | RN01: El precio por defecto es 55 si no se proporciona.<br>RN02: El formato por defecto es '2D' si no se proporciona.<br>RN03: El idioma por defecto es 'ESP' si no se proporciona.<br>RN04: El horario se convierte de string a Date antes de guardar.<br>RN05: Al listar, el horario se convierte a ISO string. |
| **Reglas de calidad** | RC01: Todas las operaciones requieren token JWT con rol 'admin'.<br>RC02: No se valida que sala_id o pelicula_id existan en la BD. |