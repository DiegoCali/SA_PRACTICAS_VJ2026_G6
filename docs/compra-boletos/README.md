# Diagramas

## Actividades

![Diagrama de Actividades - CDU05 Compra de Boletos](./compra-boletos-act.svg)

## Secuencia

![Diagrama de Secuencia - CDU05 Compra de Boletos](./compra-boletos-sec.svg)

## Entidad relacion

![Diagrama Entidad-Relación - CDU05 Compra de Boletos](./compra-boletos-er.svg)

## Caso de uso

![Diagrama de Casos de Uso - CDU05 Compra de Boletos](./compra-boletos-cdu.svg)

# Casos de Uso: Gestión Compra de Boletos

### CU-001: Realizar Compra

**Código:** CU-001  
**Actor Principal:** Usuario  
**Actores Secundarios:** Pasarela de Pagos (Simulada)  

**Descripción:**  
El usuario inicia el proceso de compra de boletos seleccionando los asientos deseados y proporcionando sus datos de facturación para obtener los boletos de su función. Este es el flujo orquestador central.

**Precondiciones:**  
- El usuario debe estar autenticado en el sistema.
- El usuario debe haber seleccionado previamente los asientos.
- El usuario debe proporcionar los datos de facturación en un formulario (NIT, Nombre Cliente, Dirección).

**Flujo Principal (Básico):**  
1. El Usuario envía la solicitud para iniciar la compra con la lista de asientos y sus datos de facturación.
2. El sistema incluye el caso de uso **Consultar Asientos Seleccionados (CU-002)** para validar la disponibilidad.
3. El sistema valida que los asientos están disponibles.
4. El sistema incluye el caso de uso **Pago con tarjeta (CU-003)** para procesar la transacción.
5. El sistema confirma la recepción del pago aprobado.
6. El sistema registra la Compra y genera los Boletos asociados (con su respectivo Código QR).
7. El sistema confirma la compra y retorna los boletos generados al Usuario.

**Flujos Alternativos (Excepciones):**  
- **3a. Error de disponibilidad:** 
  1. Si en el paso 3 los asientos no son válidos o ya están ocupados, el sistema muestra un Error de Disponibilidad al usuario.
  2. El flujo termina.
- **5a. Pago rechazado:** 
  1. Si el pago es rechazado por la pasarela, se ejecuta el caso de uso extendido **Cancelar compra (CU-004)**.
- **5b. Cancelación voluntaria:** 
  1. El usuario decide no continuar con la transacción antes de confirmar el pago y ejecuta el caso de uso extendido **Cancelar compra (CU-004)**.

**Postcondiciones:**  
- Se crea un registro de la `Compra` en estado "Completada".
- Se crea el registro del `Pago` asociado a la compra.
- Se crean los `Boleto`s (con su ID de función y Código QR).
- Los asientos quedan definitivamente bloqueados/vendidos.

---

### CU-002: Consultar Asientos Seleccionados

**Código:** CU-002  
**Actor Principal:** Servicio Compra Boletos  
**Actores Secundarios:** N/A  

**Descripción:**  
El sistema verifica que la lista de asientos seleccionados por el usuario se encuentre validada y disponible antes de proceder con el cobro.

**Precondiciones:**  
- El sistema recibe una lista de IDs de asientos que el usuario desea comprar.

**Flujo Principal (Básico):**  
1. El Servicio Compra Boletos recibe la petición de validación de asientos.
2. El sistema consulta el estado actual de los asientos solicitados (verificando en las entidades correspondientes al otro microservicio).
3. El sistema confirma que todos los asientos están disponibles.
4. El sistema reserva temporalmente los asientos.
5. El sistema retorna la confirmación de validez al flujo de compra.

**Flujos Alternativos (Excepciones):**  
- **3a. Asientos no válidos o ya ocupados:** 
  1. Si uno o más asientos ya no están disponibles, el sistema retorna un rechazo de disponibilidad.

**Postcondiciones:**  
- Los asientos verificados se confirman como listos para ser pagados.

---

### CU-003: Pago con tarjeta

**Código:** CU-003  
**Actor Principal:** Usuario  
**Actores Secundarios:** Pasarela de Pagos (Simulada)  

**Descripción:**  
Gestiona la comunicación con la pasarela de pagos simulada para procesar el monto total de la compra mediante tarjeta de crédito o débito.

**Precondiciones:**  
- Los asientos han sido validados exitosamente.
- Existe un monto total calculado para la compra.

**Flujo Principal (Básico):**  
1. El sistema solicita al Usuario los datos de su tarjeta (Tipo de Tarjeta, etc.).
2. El Usuario provee la información de pago.
3. El sistema envía los datos de la compra (monto) y la tarjeta a la Pasarela de Pagos simulada.
4. La Pasarela de Pagos procesa la transacción.
5. La Pasarela de Pagos retorna una respuesta de Aprobación.
6. El sistema crea un registro de `Pago` con el estado "Aprobado", el tipo de tarjeta, el monto y vinculado al ID de la Compra.

**Flujos Alternativos (Excepciones):**  
- **5a. Pago Rechazado:** 
  1. La Pasarela de Pagos retorna una respuesta de Rechazo (fondos insuficientes, tarjeta inválida, etc.).
  2. El sistema notifica al flujo principal que el pago no fue aprobado.

**Postcondiciones:**  
- Si es exitoso, se confirma el cobro y se almacena la transacción de `Pago`.

---

### CU-004: Cancelar compra

**Código:** CU-004  
**Actor Principal:** Usuario  
**Actores Secundarios:** Servicio Compra Boletos  

**Descripción:**  
Cancela y revierte el proceso de compra, ya sea por el rechazo de la pasarela de pagos o por una decisión explícita y voluntaria del usuario.

**Precondiciones:**  
- El caso de uso **Realizar Compra (CU-001)** debe estar en progreso.

**Flujo Principal (Básico) - Cancelación Voluntaria:**  
1. El Usuario selecciona la opción de "Cancelar Compra" en la interfaz.
2. El sistema solicita confirmación para cancelar la transacción en curso.
3. El Usuario confirma la cancelación.
4. El sistema libera la reserva temporal de los asientos.
5. El sistema cambia el estado de la `Compra` a "Cancelada".
6. El sistema notifica al usuario que la compra ha sido cancelada exitosamente.

**Flujos Alternativos (Excepciones):**  
- **1a. Cancelación automática por pago rechazado:** 
  1. El sistema detecta un rechazo desde la Pasarela de Pagos.
  2. El flujo continúa desde el paso 4 del flujo principal, cancelando la compra automáticamente e informando el error de pago al usuario.
- **3a. Usuario se arrepiente de cancelar:**
  1. El Usuario no confirma la cancelación.
  2. El sistema retoma el caso de uso de compra en el paso donde se quedó.

**Postcondiciones:**  
- El estado de la `Compra` es "Cancelada".
- Los asientos son liberados y quedan disponibles para otros usuarios.
- No se genera ningún `Boleto`.

### CU-005: Visualización de Boletos Comprados

**Código:** CU-005  
**Actor Principal:** Usuario  
**Actores Secundarios:** Ninguno  

**Descripción:**  
Permite al usuario visualizar todos los boletos que ha comprado previamente, organizados por compra, con la posibilidad de aplicar filtros y ver el detalle de cada boleto (incluyendo el código QR para validación).

**Precondiciones:**  
- El usuario debe haber realizado al menos una compra exitosa.
- El usuario debe estar autenticado en el sistema.

**Flujo Principal (Básico):**  

1. El Usuario selecciona la opción "Ver mis boletos" desde la interfaz.
2. El Sistema solicita al Servicio de Compra de Boletos la lista de boletos del usuario.
3. El Servicio de Compra de Boletos consulta la Base de Datos:
4. La Base de Datos retorna los boletos encontrados.
5. El Sistema retorna al Usuario el listado de compras con sus respectivos boletos.
6. El Usuario visualiza el listado con la siguiente información:
   - Número de compra
   - Fecha de compra
   - Estado de la compra
   - Lista de asientos comprados
   - Código QR de cada boleto
   - Estado de uso (usado/no usado)

**Flujos Alternativos (Excepciones):**  

- **3a. Usuario sin compras:**
  1. La consulta a la Base de Datos retorna 0 resultados.
  2. El Sistema muestra un mensaje: "No tienes boletos comprados aún".

- **6a. Error de conexión con la Base de Datos:**
  1. El Servicio de Compra de Boletos captura la excepción.
  2. El Sistema muestra un mensaje de error: "No se pudo recuperar la información de tus boletos. Intenta nuevamente más tarde."

  **Postcondiciones:**  
- El usuario visualiza correctamente la información de sus boletos.
- No se realizan modificaciones en la Base de Datos.
- El usuario puede verificar el estado de sus boletos y el código QR para validación en el evento.

### CU-006: Descarga de Boletos Comprados

**Código:** CU-006  
**Actor Principal:** Usuario  
**Actores Secundarios:** Servicio de Generación de PNG  

**Descripción:**  
Permite al usuario descargar sus boletos comprados en formato PNG, ya sea inmediatamente después de la compra o desde el listado de boletos en su perfil.

**Precondiciones:**  
- El usuario debe tener boletos comprados y disponibles.
- El usuario debe estar autenticado en el sistema.
- Los boletos deben estar en estado "COMPLETADA" (pago aprobado).

**Flujo Principal (Básico):**  

1. El Usuario accede a sus boletos (desde el resultado de compra o desde su perfil).
2. El Usuario selecciona la opción de descarga.
3. El Sistema envía los boletos seleccionados al Servicio de Generación de PNG.
4. El Servicio de Generación de PNG crea un archivo PNG con:
   - Información de la compra (número, fecha, total)
   - Datos del cliente
   - Código QR de cada boleto
   - Detalle de asiento, sala y función
   - Estado de uso del boleto
5. El Sistema retorna el archivo PNG al Usuario.
6. El Usuario descarga el archivo a su dispositivo.

**Flujos Alternativos (Excepciones):**  

- **4a. Error al generar el PNG:**
  1. El Servicio de Generación de PNG captura la excepción.
  2. El Sistema muestra un mensaje de error: "No se pudo generar el PNG. Intenta nuevamente más tarde."


