# Documentación de Caso de Uso Extendido

Esta carpeta corresponde a un caso de uso extendido CDU03 - Seleccion de asientos

## Estructura de la carpeta

En esta carpeta se deben incluir los siguientes diagramas. Para cada uno se debe subir el archivo editable crudo (`.drawio`) y su respectiva versión exportada en vector (`.svg`):


**Responsable Original:**
- **Diagramas de Casos de Uso**
- **Diagramas de Entidad-Relación** (por cada microservicio involucrado)
- **Diagramas de Actividades** (Flujos de selección y estado)
- **Diagramas de Secuencias** (Comunicación asíncrona, Message Broker)


## CDU03 - Selección de Asientos
![alt text](./CDU03-Selecionar-asientos.png)


---


## Tabla CDU03.1 - Ingresar cantidad de asientos

| Campo             | Detalle                                                                                                                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nombre** | Ingresar cantidad de asientos |
| **Codigo** | CDU03.1 |
| **actores** | Usuario |
| **Descripcion** | El usuario define cuántos boletos desea comprar para la función seleccionada. |
| **Precondiciones** | El usuario está en la pantalla de selección de asientos. |
| **PostCondiciones** | El sistema valida que la cantidad solicitada sea válida. |
| **Flujo principal** | 1. El usuario escribe el número de asientos.<br>2. El sistema verifica que no exceda los asientos libres.<br>3. El sistema habilita el mapa para elegir esa cantidad exacta. |
| **Flujo alterno** | **A1 - Cantidad inválida**: El usuario ingresa cero o un número negativo; el sistema muestra error y solicita un número válido.<br>**A2 - Excede disponibilidad**: La cantidad es mayor a los asientos libres; el sistema pide reducir el número. |
| **Reglas de negocio** | RN01: La cantidad mínima es 1 asiento.<br>RN02: La cantidad máxima por transacción es 10 asientos. |
| **Reglas de calidad** | RC01: La validación de cantidad se hace en el frontend y se revalida en el backend. |

---

## Tabla CDU03.2 - Seleccionar asientos deseados

| Campo             | Detalle                                                                                                                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nombre** | Seleccionar asientos deseados |
| **Codigo** | CDU03.2 |
| **actores** | Usuario  |
| **Descripcion** | El usuario elige los asientos específicos dentro del mapa interactivo de la sala. |
| **Precondiciones** | El usuario ya ingresó una cantidad válida de asientos. |
| **PostCondiciones** | Los asientos elegidos se marcan como "seleccionados temporalmente". |
| **Flujo principal** | 1. El usuario da clic en un asiento disponible.<br>2. El sistema lo marca como "seleccionado".<br>3. El usuario repite hasta completar la cantidad deseada.<br>4. El sistema no permite seleccionar más de la cantidad indicada. |
| **Flujo alterno** | **A1 - Cambiar selección**: El usuario da clic en un asiento ya seleccionado para desmarcarlo y elegir otro.<br>**A2 - Asiento ocupado en tiempo real**: Mientras el usuario elige, otro usuario compra el mismo asiento; el sistema lo actualiza a ocupado y notifica el cambio. |
| **Reglas de negocio** | RN01: No se pueden seleccionar asientos ocupados.<br>RN02: Un asiento bloqueado por otro usuario no puede ser seleccionado.<br>RN03: El mapa se actualiza en tiempo real con el estado actual. |
| **Reglas de calidad** | RC01: La selección debe reflejarse en menos de 1 segundo.|

---

## Tabla CDU03.3 - Confirmar selección

| Campo             | Detalle                                                                                                                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nombre** | Confirmar selección |
| **Codigo** | CDU03.3 |
| **actores** | Usuario |
| **Descripcion** | El usuario confirma formalmente los asientos elegidos para continuar con el pago. |
| **Precondiciones** | El usuario ha seleccionado exactamente la cantidad solicitada de asientos. |
| **PostCondiciones** | Se envía un mensaje a la cola de validación de reserva. |
| **Flujo principal** | 1. El usuario presiona el botón "Confirmar selección".<br>2. El sistema envía los asientos elegidos a la cola de mensajería.<br>3. Un consumidor procesa la solicitud.<br>4. El sistema responde que la reserva temporal es válida.<br>5. El sistema redirige al flujo de pago. |
| **Flujo alterno** | **A1 - Asientos ya ocupados**: El consumidor detecta que un asiento ya fue pagado; el sistema rechaza la confirmación y muestra error.<br>**A2 - Tiempo de espera agotado**: La cola tarda más de 5 segundos; el sistema notifica reintento. |
| **Reglas de negocio** | RN01: Solo se confirma si todos los asientos siguen disponibles.<br>RN02: La confirmación no espera respuesta síncrona; entra a cola.<br>RN03: Una confirmación exitosa cambia el estado a "reservado en proceso de pago". |
| **Reglas de calidad** | RC01: El servicio de confirmación no debe bloquear el hilo principal. |

## Diagrama Entidad Relacion
![alt text](./ER-Selecionar-siento.png)


## Diagrama de Actividades 
![alt text](./Actividades-seleccionar-asientos.jpg)

## Diagrama de Secuencia
![alt text](./Secuencia-selecionar-asientos.jpg)