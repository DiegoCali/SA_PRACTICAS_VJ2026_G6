# Documentación de Caso de Uso Extendido

Esta carpeta corresponde a un caso de uso extendido del sistema.

## Estructura de la carpeta

En esta carpeta se deben incluir los siguientes diagramas. Para cada uno se debe subir el archivo editable crudo (`.drawio`) y su respectiva versión exportada en vector (`.svg`):

Debido a la alta complejidad de este dominio (manejo de concurrencia), las responsabilidades se han dividido de la siguiente manera:

**Responsable Original:**
- **Diagramas de Casos de Uso**
- **Diagramas de Escenarios** (si aplica)
- **Diagramas de Entidad-Relación** (por cada microservicio involucrado)

**Dereck:**
- **Diagramas de Actividades** (Flujos de selección y estado)
- **Diagramas de Secuencias** (Comunicación asíncrona, Message Broker)

> **Nota:** No se han creado los archivos `.drawio` ni `.svg` por defecto. Los responsables de documentar el caso de uso deberán generar los diagramas y almacenarlos en esta carpeta siguiendo la convención de extensiones.

## Plantilla del Caso de Uso

Utilicen la siguiente plantilla en Markdown para documentar y detallar el caso de uso correspondiente:

### [Nombre del Caso de Uso]

**Código:** CU-XXX  
**Actor Principal:** [Nombre del actor que inicia el caso de uso]  
**Actores Secundarios:** [Si aplica, otros actores o sistemas involucrados]  

**Descripción:**  
[Breve descripción de lo que el actor quiere lograr con este caso de uso.]

**Precondiciones:**  
- [Condición que debe ser verdadera antes de que el caso de uso pueda comenzar.]
- [Otra precondición...]

**Flujo Principal (Básico):**  
1. El actor hace [acción].
2. El sistema responde con [respuesta].
3. El actor provee [información].
4. El sistema valida y realiza [proceso].
5. El sistema notifica el éxito de la operación.

**Flujos Alternativos (Excepciones):**  
- **2a. Excepción de validación:** 
  1. Si en el paso 2 la validación falla, el sistema muestra el error "XXX".
  2. El actor corrige la información y el flujo retorna al paso 2 del flujo principal.
- **[Otro flujo alternativo]**

**Postcondiciones:**  
- [Estado final del sistema si el caso de uso es exitoso.]
- [Otra postcondición...]
