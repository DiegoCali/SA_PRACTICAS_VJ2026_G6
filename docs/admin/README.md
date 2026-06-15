# Documentación de Caso de Uso Extendido

Esta carpeta corresponde al caso de uso extendido **CDU06/CDU07 - Módulo de Administracion** e incluye la gestión de cines, salas, funciones y carga masiva de películas desde CSV.


## Diagramas del módulo

### Diagramas disponibles - Gestión de Cines y Salas

- **Casos de Uso**
  - Archivo editable: [GescionCines_CDU.drawio](./GescionCines_CDU.drawio)
  - Archivo exportado: [GescionCines_CDU.svg](./GescionCines_CDU.svg)
- **Diagrama de Actividades**
  - Archivo editable: [Cine_act.drawio](./Cine_act.drawio)
  - Archivo exportado: [Cine_act.svg](./Cine_act.svg)
  - Archivo editable: [Sala_act.drawio](./Sala_act.drawio)
  - Archivo exportado: [Sala_act.svg](./Sala_act.svg)
- **Diagrama de Secuencias**
  - Archivo editable: [Cines_sec.drawio](./Cines_sec.drawio)
  - Archivo exportado: [Cines_sec.svg](./Cines_sec.svg)
  - Archivo editable: [Sala_sec.drawio](./Sala_sec.drawio)
  - Archivo exportado: [Sala_sec.svg](./Sala_sec.svg)

### Diagramas disponibles - Gestión de Funciones y Horarios

- **Casos de Uso**
  - Archivo editable: [7-Funciones_CDU.drawio](./7-Funciones_CDU.drawio)
  - Archivo exportado: [7-Funciones_CDU.svg](./7-Funciones_CDU.svg)
- **Diagrama de Actividades**
  - Archivo editable: [Funcion_act.drawio](./Funcion_act.drawio)
  - Archivo exportado: [Funcion_act.svg](./Funcion_act.svg)
- **Diagrama de Secuencias**
  - Archivo editable: [Funcion_sec.drawio](./Funcion_sec.drawio)
  - Archivo exportado: [Funcion_sec.svg](./Funcion_sec.svg)

### Diagramas de carga masiva CSV

- Diagrama de casos de uso para **CDU08 - Carga masiva de películas desde CSV**.
- Diagrama de actividad para validación, importación y reporte de errores CSV.
- Diagrama de secuencia entre Panel Admin, API Gateway, servicio de cartelera y base de datos de películas.

## CDU06 - Gestion de Cines y Salas
![Diagrama de Casos de Uso - CDU06 - Gestion de Cines y Salas](./GescionCines_CDU.svg)

### Tabla CDU06.1 - Gestión de Cines


| Campo | Detalle |
|-------|---------|
| **Nombre** | Gestión de Cines |
| **Código** | CDU06.1 |
| **Actores** | Administrador |
| **Descripción** | El administrador visualiza la lista de cines registrados, puede crear nuevos cines, modificar los datos de un cine existente o eliminar un cine (lo que también elimina todas sus salas y funciones asociadas). |
| **Precondiciones** | El administrador está autenticado en el sistema con rol 'admin'. |
| **PostCondiciones** | Dependiendo de la acción realizada, la lista de cines se actualiza reflejando los cambios en la base de datos. |
| **Flujo principal** | 1. El administrador accede al apartado "Gestión de Cines y Salas".<br>2. El sistema muestra la lista de cines existentes.<br>3. El administrador selecciona una de las siguientes opciones:<br>&nbsp;&nbsp;&nbsp;&nbsp;**A. Crear un nuevo cine**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Completa el formulario con nombre, dirección y ciudad.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Confirma la creación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema agrega el nuevo cine a la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;**B. Modificar un cine existente**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Selecciona un cine de la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema carga sus datos en el formulario.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El administrador edita los campos deseados.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Confirma los cambios.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema actualiza la información del cine.<br>&nbsp;&nbsp;&nbsp;&nbsp;**C. Eliminar un cine**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Selecciona un cine de la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema solicita confirmación (advirtiendo que se eliminarán también sus salas y funciones).<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El administrador confirma la eliminación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema elimina el cine y todo su contenido asociado. |
| **Flujo alterno** | **A1 - Cancelar eliminación**: El administrador cancela el diálogo de confirmación y el cine no se elimina.<br>**A2 - Cancelar creación/modificación**: El administrador cierra el formulario sin guardar los cambios. |
| **Reglas de negocio** | RN01: El nombre del cine es obligatorio.<br>RN02: La dirección es obligatoria.<br>RN03: La ciudad es obligatoria.<br>RN04: Al eliminar un cine, se eliminan automáticamente todas sus salas y funciones. |
| **Reglas de calidad** | RC01: La eliminación debe mostrar un mensaje de advertencia claro sobre la eliminación en cascada.<br>RC02: Los formularios deben validar que los campos obligatorios no estén vacíos antes de enviar. |

---
## Tabla CDU06.2 - Gestión de Salas

| Campo | Detalle |
|-------|---------|
| **Nombre** | Gestión de Salas |
| **Código** | CDU06.2 |
| **Actores** | Administrador |
| **Descripción** | El administrador visualiza las salas del cine seleccionado, puede crear nuevas salas asociadas a ese cine, modificar los datos de una sala existente o eliminar una sala (lo que también elimina todas sus funciones asociadas). |
| **Precondiciones** | El administrador está autenticado con rol 'admin'. Debe haber al menos un cine seleccionado en la lista de cines. |
| **PostCondiciones** | Dependiendo de la acción realizada, la lista de salas del cine seleccionado se actualiza reflejando los cambios en la base de datos. |
| **Flujo principal** | 1. El administrador accede al apartado "Gestión de Cines y Salas".<br>2. El sistema muestra la lista de cines y las salas del primer cine.<br>3. El administrador puede seleccionar un cine diferente para ver sus salas.<br>4. El administrador selecciona una de las siguientes opciones:<br>&nbsp;&nbsp;&nbsp;&nbsp;**A. Crear una nueva sala**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Completa el formulario con nombre y capacidad.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Confirma la creación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema agrega la nueva sala a la lista del cine seleccionado.<br>&nbsp;&nbsp;&nbsp;&nbsp;**B. Modificar una sala existente**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Selecciona una sala de la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema carga sus datos en el formulario.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El administrador edita nombre o capacidad.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Confirma los cambios.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema actualiza la información de la sala.<br>&nbsp;&nbsp;&nbsp;&nbsp;**C. Eliminar una sala**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Selecciona una sala de la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema solicita confirmación (advirtiendo que se eliminarán también sus funciones).<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El administrador confirma la eliminación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema elimina la sala y todas sus funciones asociadas. |
| **Flujo alterno** | **A1 - Cancelar eliminación**: El administrador cancela el diálogo de confirmación y la sala no se elimina.<br>**A2 - Cancelar creación/modificación**: El administrador cierra el formulario sin guardar los cambios.<br>**A3 - Capacidad inválida**: El administrador ingresa una capacidad menor o igual a 0; el sistema muestra un error y no guarda. |
| **Reglas de negocio** | RN01: El nombre de la sala es obligatorio.<br>RN02: La capacidad debe ser un número entero mayor a 0.<br>RN03: Una sala pertenece al cine que está seleccionado en el momento de su creación.<br>RN04: Al eliminar una sala, se eliminan automáticamente todas sus funciones. |
| **Reglas de calidad** | RC01: La eliminación debe mostrar un mensaje de advertencia claro sobre la eliminación de funciones.<br>RC02: El formulario debe validar que la capacidad sea un número positivo antes de enviar.<br>RC03: Al seleccionar un cine diferente, la lista de salas debe actualizarse automáticamente. |

## Diagramas de Secuencias
### Gestion de Cines
![Diagrama de Secuencia- Gestion de Cines](./Cines_sec.svg)
### Gestion de Salas
![Diagrama de Secuencia- Gestion de Salas](./Sala_sec.svg)


## Diagramas de Actividades
### Gestion de Cines
![Diagrama de Actividades- Gestion de Cines](./Cine_act.svg)
### Gestion de Salas
![Diagrama de Actividades- Gestion de Salas](./Sala_act.svg)


## CDU07 - Gestion de Funciones y Horarios
![Diagrama de Casos de Uso - CDU07 - Gestion de Funciones y Horarios](./7-Funciones_CDU.svg)

### Tabla CDU07.1 - Gestión de Horarios y Funciones

| Campo | Detalle |
|-------|---------|
| **Nombre** | Gestión de Horarios y Funciones |
| **Código** | CDU07.1 |
| **Actores** | Administrador |
| **Descripción** | El administrador visualiza la lista de funciones registradas, puede crear nuevas funciones asignando sala, película, horario, precio, formato e idioma; modificar los datos de una función existente o eliminar una función. |
| **Precondiciones** | El administrador está autenticado en el sistema con rol 'admin'. Existen salas y películas registradas previamente. |
| **PostCondiciones** | Dependiendo de la acción realizada, la lista de funciones se actualiza reflejando los cambios en la base de datos. |
| **Flujo principal** | 1. El administrador accede al apartado "Gestión de Horarios y Funciones".<br>2. El sistema muestra la lista de funciones existentes.<br>3. El administrador selecciona una de las siguientes opciones:<br>&nbsp;&nbsp;&nbsp;&nbsp;**A. Crear una nueva función**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Completa el formulario con sala, película, fecha y hora.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Opcionalmente ingresa precio, formato e idioma (si no se ingresan, se aplican valores por defecto: precio=55, formato='2D', idioma='ESP').<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Confirma la creación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema agrega la nueva función a la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;**B. Modificar una función existente**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Selecciona una función de la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema carga sus datos en el formulario.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El administrador edita los campos deseados (sala, película, horario, precio, formato, idioma).<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Confirma los cambios.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema actualiza la información de la función.<br>&nbsp;&nbsp;&nbsp;&nbsp;**C. Eliminar una función**<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Selecciona una función de la lista.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema solicita confirmación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El administrador confirma la eliminación.<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- El sistema elimina la función de la lista. |
| **Flujo alterno** | **A1 - Cancelar eliminación**: El administrador cancela el diálogo de confirmación y la función no se elimina.<br>**A2 - Cancelar creación/modificación**: El administrador cierra el formulario sin guardar los cambios.<br>**A3 - Función no encontrada**: Si al intentar modificar o eliminar la función ya no existe, el sistema muestra un mensaje de error. |
| **Reglas de negocio** | RN01: La sala es obligatoria para crear una función.<br>RN02: La película es obligatoria para crear una función.<br>RN03: El horario es obligatorio para crear una función.<br>RN04: Si no se ingresa precio, se asigna 55 por defecto.<br>RN05: Si no se ingresa formato, se asigna '2D' por defecto.<br>RN06: Si no se ingresa idioma, se asigna 'ESP' por defecto. |
| **Reglas de calidad** | RC01: El horario debe mostrarse en un formato legible en la lista de funciones.<br>RC02: El formulario debe permitir seleccionar sala y película desde listas desplegables.<br>RC03: El campo de horario debe usar un selector de fecha y hora. |

## Diagramas de Secuencias
![Diagrama de Secuencia- Gestion de Cines](./Funcion_sec.svg)


## Diagramas de Actividades
![Diagrama de Actividades- Gestion de Cines](./Funcion_act.svg)

---

## CDU08 - Carga Masiva de Películas desde CSV

### Tabla CDU08.1 - Carga masiva de películas

| Campo | Detalle |
|-------|---------|
| **Nombre** | Carga masiva de películas desde CSV |
| **Código** | CDU08.1 |
| **Actores** | Administrador |
| **Descripción** | El administrador carga un archivo `.csv` con múltiples películas para registrar o actualizar el catálogo de cartelera en una sola operación. |
| **Precondiciones** | El administrador está autenticado con rol `admin`.<br>El archivo tiene extensión `.csv` y usa las columnas definidas por el equipo. |
| **PostCondiciones** | Las películas válidas quedan registradas en el servicio de cartelera y el sistema informa cuántos registros fueron procesados, importados y rechazados. |
| **Flujo principal** | 1. El administrador ingresa al panel de administración.<br>2. Selecciona la opción "Carga masiva de películas".<br>3. El sistema muestra el selector de archivo y el formato esperado.<br>4. El administrador selecciona un archivo `.csv` y confirma la carga.<br>5. El backend valida extensión, encabezados y contenido de cada fila.<br>6. El sistema persiste las filas válidas en la base de datos de películas.<br>7. El sistema muestra un resumen de importación. |
| **Flujo alterno** | **A1 - Archivo inválido**: Si el archivo no es `.csv`, el sistema rechaza la carga.<br>**A2 - Columnas inválidas**: Si faltan columnas obligatorias, el sistema rechaza el archivo completo.<br>**A3 - Filas inválidas**: Si algunas filas tienen errores, el sistema informa los errores y no las importa.<br>**A4 - Error de persistencia**: Si falla la base de datos, el sistema informa el error y evita confirmar una importación parcial sin trazabilidad. |
| **Reglas de negocio** | RN01: Las columnas mínimas recomendadas son `titulo`, `sinopsis`, `categoria`, `genero`, `duracion`, `poster_url`, `fecha_estreno` y `activa`.<br>RN02: `categoria` solo acepta `ESTRENO`, `PREVENTA` o `REESTRENO`.<br>RN03: `duracion` debe ser un entero positivo cuando venga informada.<br>RN04: `fecha_estreno` debe usar formato ISO `YYYY-MM-DD` cuando venga informada.<br>RN05: El administrador debe poder seguir usando carga manual aunque exista carga masiva. |
| **Reglas de calidad** | RC01: La importación debe validar datos antes de persistir.<br>RC02: El proceso debe retornar un resumen claro de registros aceptados y rechazados.<br>RC03: La operación debe estar protegida por JWT y rol `admin`. |

### Formato CSV propuesto

```csv
titulo,sinopsis,categoria,genero,duracion,poster_url,fecha_estreno,activa
Matrix Remasterizada,Neo regresa a cartelera,REESTRENO,Ciencia Ficción,136,https://example.com/matrix.jpg,2026-07-01,true
```

### Interfaces del flujo

| Capa | Responsabilidad |
|---|---|
| Frontend admin | Pantalla o acción para seleccionar CSV y mostrar resumen de importación. |
| API Gateway | Endpoint protegido, por ejemplo `POST /admin/peliculas/csv`, con soporte multipart o carga de archivo. |
| Contrato interno | RPC o integración hacia el servicio dueño de películas para importar filas validadas. |
| Servicio de películas | Parser/validador CSV, inserción transaccional y reporte de errores por fila. |
| Pruebas | Casos unitarios para archivo válido, extensión inválida, columnas faltantes, categoría inválida y persistencia fallida. |
