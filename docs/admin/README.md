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

### Diagramas disponibles - Validacion de Boletos

- **Diagrama de Casos de Uso**
  - Archivo editable: [ValidacionBoletos_CDU.drawio](./ValidacionBoletos_CDU.drawio)
  - Archivo exportado: [ValidacionBoletos_CDU.svg](./ValidacionBoletos_CDU.svg)
- **Diagrama de Actividades**
  - Archivo editable: [ValidacionBoletos_act.drawio](./ValidacionBoletos_act.drawio)
  - Archivo exportado: [ValidacionBoletos_act.svg](./ValidacionBoletos_act.svg)
- **Diagrama de Secuencias**
  - Archivo editable: [ValidacionBoletos_sec.drawio](./ValidacionBoletos_sec.drawio)
  - Archivo exportado: [ValidacionBoletos_sec.svg](./ValidacionBoletos_sec.svg)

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

## CDU09 - Validacion de Boletos en Panel Admin

![Diagrama de Casos de Uso - Validacion de Boletos](./ValidacionBoletos_CDU.svg)

| Campo | Detalle |
|-------|---------|
| **Nombre** | Validacion de boletos en panel admin |
| **Codigo** | CDU09 |
| **Actores** | Administrador |
| **Descripcion** | El administrador valida boletos desde el panel mediante lectura automatica del codigo de acceso o, ante una contingencia, mediante una busqueda avanzada y validacion manual. |
| **Precondiciones** | El administrador esta autenticado con rol `admin`.<br>Existe una funcion con boletos emitidos y asientos reservados. |
| **PostCondiciones** | Si la validacion es exitosa, el boleto queda marcado como `USADO/INVALIDO` de manera irreversible y el asiento correspondiente pasa a estado `EN USO`. |
| **Flujo principal** | 1. El administrador abre la pantalla de validacion de boletos.<br>2. El sistema muestra lector QR y buscador avanzado.<br>3. El administrador escanea el boleto.<br>4. Si la lectura es correcta, el sistema valida el boleto contra el servicio de boletos.<br>5. Si el boleto existe y no fue usado, el sistema lo marca como usado de forma irreversible.<br>6. El sistema actualiza de inmediato el asiento a `EN USO` en la funcion.<br>7. El panel muestra acceso autorizado. |
| **Flujo alterno** | **A1 - Boleto ya usado o inexistente**: El sistema informa ingreso no autorizado o boleto no encontrado.<br>**A2 - Error de lectura**: Si el lector no puede validar automaticamente pero el cliente presenta un boleto fisico veridico, el administrador usa el buscador avanzado por ID, fecha y pelicula.<br>**A3 - Validacion manual**: Si el registro existe y sigue disponible, el administrador fuerza la validacion, el boleto queda usado y el asiento pasa a `EN USO`. |
| **Reglas de negocio** | RN01: Un boleto usado no puede reutilizarse.<br>RN02: La validacion exitosa debe dejar trazado el boleto como `USADO/INVALIDO`.<br>RN03: La validacion manual solo aplica si existe un registro verificable en el sistema.<br>RN04: El asiento asociado debe reflejar estado `EN USO` tras una validacion exitosa. |
| **Reglas de calidad** | RC01: El panel debe informar claramente si el resultado fue `autorizado`, `ya usado` o `no encontrado`.<br>RC02: La contingencia manual debe permitir buscar por ID del boleto, rango de fechas y pelicula.<br>RC03: La accion de validacion debe estar protegida por permisos de administrador. |

---

## Tabla CDU09.1 - Validar boleto por QR

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Validar boleto por QR |
| **Codigo** | CDU09.1 |
| **Actores** | Administrador |
| **Descripcion** | El administrador procesa el codigo de acceso del boleto desde el lector o una imagen QR para permitir el ingreso automatico del cliente. |
| **Precondiciones** | El administrador esta autenticado en el panel.<br>El lector o modulo de carga de imagen se encuentra disponible.<br>El boleto fue emitido previamente por el sistema. |
| **PostCondiciones** | Si la validacion es correcta, el boleto queda marcado como usado de forma irreversible y el asiento asociado cambia a `EN USO`. |
| **Flujo principal** | 1. El administrador abre la pantalla de validacion.<br>2. El sistema habilita el lector QR o la carga de una imagen.<br>3. El administrador escanea el boleto o sube la imagen del codigo.<br>4. El frontend decodifica el contenido y lo envia a `POST /admin/boletos/validar`.<br>5. El API Gateway reenvia la solicitud al servicio de boletos.<br>6. El servicio busca el boleto y verifica que exista y que no haya sido usado.<br>7. El sistema marca el boleto como `USADO/INVALIDO` de manera irreversible.<br>8. El sistema actualiza el asiento de la funcion a `EN USO`.<br>9. El panel muestra `Acceso autorizado`. |
| **Flujo alterno** | **A1 - Lectura invalida**: El QR no puede decodificarse; el sistema informa error de lectura y ofrece la contingencia manual.<br>**A2 - Boleto ya usado**: El sistema detecta que el boleto ya fue validado previamente y rechaza el ingreso.<br>**A3 - Boleto inexistente**: El codigo no corresponde a un registro emitido por el sistema. |
| **Reglas de negocio** | RN01: El QR debe mapear a un identificador de boleto unico.<br>RN02: La validacion automatica solo se aprueba si el boleto sigue disponible.<br>RN03: Una vez validado, el mismo boleto no puede volver a autorizar otro ingreso. |
| **Reglas de calidad** | RC01: El tiempo de respuesta debe ser apto para control de acceso en taquilla.<br>RC02: El resultado debe mostrarse con mensajes claros y diferenciados.<br>RC03: La operacion debe quedar protegida por permisos de administrador. |

---

## Tabla CDU09.2 - Informar boleto ya usado o inexistente

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Informar boleto ya usado o inexistente |
| **Codigo** | CDU09.2 |
| **Actores** | Administrador |
| **Descripcion** | El sistema informa al administrador cuando el boleto escaneado no puede autorizar el ingreso porque ya fue utilizado o no existe. |
| **Precondiciones** | El administrador intento una validacion automatica o manual.<br>El servicio de boletos respondio con un estado no autorizable. |
| **PostCondiciones** | El ingreso queda rechazado y no se modifica ni el estado del asiento ni la disponibilidad del boleto. |
| **Flujo principal** | 1. El administrador envia la validacion del boleto.<br>2. El sistema consulta el estado del boleto.<br>3. El backend determina que el boleto ya fue usado o que no existe.<br>4. El API Gateway responde con un estado de rechazo.<br>5. El panel muestra `Ingreso no autorizado` o `Boleto no encontrado`. |
| **Flujo alterno** | **A1 - Ya usado**: El boleto existe pero figura como utilizado; el sistema informa reutilizacion no permitida.<br>**A2 - No encontrado**: El identificador no coincide con ningun boleto persistido.<br>**A3 - Duda del cliente**: Si el cliente presenta un comprobante fisico veridico, el administrador puede continuar con el buscador avanzado. |
| **Reglas de negocio** | RN01: Un boleto usado nunca vuelve a estado disponible.<br>RN02: Un boleto inexistente no puede ser validado manualmente sin localizar primero un registro real.<br>RN03: El rechazo no debe afectar otras reservas ni otros asientos. |
| **Reglas de calidad** | RC01: El mensaje de rechazo debe distinguir entre `ya usado` y `no encontrado`.<br>RC02: El panel debe permitir continuar hacia el flujo de contingencia sin recargar toda la pantalla. |

---

## Tabla CDU09.3 - Buscar boleto con filtros avanzados

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Buscar boleto con filtros avanzados |
| **Codigo** | CDU09.3 |
| **Actores** | Administrador |
| **Descripcion** | El administrador localiza un boleto desde el panel usando el identificador del boleto y filtros complementarios para resolver incidencias de lectura o verificacion manual. |
| **Precondiciones** | El administrador esta autenticado.<br>El cliente presenta un boleto fisico o datos suficientes para identificarlo.<br>Existe acceso al servicio de boletos para consultar registros. |
| **PostCondiciones** | El sistema muestra una lista de coincidencias con el estado actual del boleto y el contexto de la funcion. |
| **Flujo principal** | 1. El administrador ingresa el ID del boleto.<br>2. Opcionalmente filtra por rango de fechas y pelicula.<br>3. El frontend envia la consulta al API Gateway.<br>4. El servicio de boletos busca registros coincidentes.<br>5. El sistema devuelve la lista de boletos con informacion enriquecida de pelicula, funcion y estado.<br>6. El administrador revisa si existe un boleto disponible para ser forzado manualmente. |
| **Flujo alterno** | **A1 - Sin resultados**: El sistema informa que no existe ningun boleto coincidente.<br>**A2 - Multiples coincidencias**: El sistema muestra la lista para que el administrador seleccione el registro correcto.<br>**A3 - Registro ya usado**: El sistema muestra el boleto pero marcado como no autorizable. |
| **Reglas de negocio** | RN01: La busqueda debe permitir localizar boletos por `id`, `public_id` o identificador equivalente del dominio.<br>RN02: Los filtros por fecha y pelicula refinan la consulta, pero no deben alterar el estado del boleto.<br>RN03: Solo un boleto encontrado y disponible puede pasar al flujo de validacion manual. |
| **Reglas de calidad** | RC01: La tabla de resultados debe mostrar claramente estado, pelicula y funcion asociada.<br>RC02: La consulta debe responder de forma consistente con los filtros ingresados.<br>RC03: La interfaz debe facilitar la seleccion del registro correcto para evitar errores operativos. |

---

## Tabla CDU09.4 - Forzar validacion manual

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Forzar validacion manual |
| **Codigo** | CDU09.4 |
| **Actores** | Administrador |
| **Descripcion** | El administrador confirma manualmente la validez de un boleto encontrado en el sistema cuando la lectura automatica no fue posible, autorizando el ingreso de manera excepcional controlada. |
| **Precondiciones** | El boleto fue localizado mediante el buscador avanzado.<br>El registro corresponde al cliente presente.<br>El boleto no figura como usado al momento de la accion. |
| **PostCondiciones** | El boleto queda marcado como usado de forma irreversible y el asiento asociado pasa a `EN USO`, igual que en la validacion automatica. |
| **Flujo principal** | 1. El administrador revisa los resultados de la busqueda avanzada.<br>2. Selecciona un boleto con estado disponible.<br>3. Presiona la accion `Forzar validacion`.<br>4. El frontend envia `POST /admin/boletos/forzar-validacion` con el identificador del boleto.<br>5. El servicio de boletos verifica nuevamente que el registro exista y siga disponible.<br>6. El sistema marca el boleto como `USADO/INVALIDO`.<br>7. El sistema cambia el asiento correspondiente a `EN USO`.<br>8. El panel muestra `Acceso autorizado` por contingencia manual. |
| **Flujo alterno** | **A1 - Boleto ya usado al confirmar**: Entre la busqueda y la accion final, otro proceso ya lo valido; el sistema rechaza la operacion.<br>**A2 - Registro inconsistente**: El boleto ya no existe o no puede vincularse correctamente con una funcion; el sistema informa error y no fuerza el ingreso.<br>**A3 - Error al actualizar asiento**: El sistema conserva el rechazo de consistencia y obliga a revision operativa antes de autorizar visualmente un ingreso. |
| **Reglas de negocio** | RN01: La validacion manual no omite la verificacion final de disponibilidad del boleto.<br>RN02: La accion solo puede ejecutarse sobre registros existentes y verificables.<br>RN03: La validacion manual debe producir el mismo resultado de negocio que la automatica: boleto usado y asiento `EN USO`.<br>RN04: El sistema no debe permitir forzar dos veces el mismo boleto. |
| **Reglas de calidad** | RC01: La accion manual debe estar claramente diferenciada para evitar activaciones accidentales.<br>RC02: La interfaz debe mostrar confirmacion visible del resultado final.<br>RC03: El proceso debe dejar trazabilidad suficiente para auditoria operativa. |

## Interfaces del flujo CDU09

| Capa | Responsabilidad |
|---|---|
| Frontend admin | Escanear o cargar QR, mostrar mensajes de autorizacion/rechazo, buscar boletos y ejecutar la contingencia manual. |
| API Gateway | Exponer endpoints protegidos como `POST /admin/boletos/validar`, `GET /admin/boletos/buscar` y `POST /admin/boletos/forzar-validacion`. |
| Servicio de boletos | Verificar existencia y estado del boleto, marcarlo como usado y devolver el resultado de validacion. |
| Servicio de asientos/reservas | Cambiar el asiento de la funcion a estado `EN USO` luego de una validacion exitosa. |
| Persistencia | Garantizar que el boleto quede `USADO/INVALIDO` de forma irreversible y que la reserva refleje el asiento `EN USO`. |

## Contrato operativo resumido

### Validacion automatica

```http
POST /admin/boletos/validar
Content-Type: application/json

{
  "codigoQR": "QR-ABC-123"
}
```

### Busqueda avanzada

```http
GET /admin/boletos/buscar?boletoId=ABC123&from=2026-06-01&to=2026-06-30&peliculaId=42
```

### Forzar validacion manual

```http
POST /admin/boletos/forzar-validacion
Content-Type: application/json

{
  "boletoId": "ABC123"
}
```

Respuesta esperada de negocio:

```json
{
  "codigo": "OK",
  "boleto": {
    "id": "ABC123",
    "usado": true
  },
  "asiento": {
    "estado": "EN_USO"
  }
}
```

### Diagramas de Actividades

![Diagrama de Actividades - Validacion de Boletos](./ValidacionBoletos_act.svg)

### Diagramas de Secuencias

![Diagrama de Secuencias - Validacion de Boletos](./ValidacionBoletos_sec.svg)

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
