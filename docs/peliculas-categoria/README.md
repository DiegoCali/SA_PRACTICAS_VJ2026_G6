# Documentación de Caso de Uso Extendido

Esta carpeta corresponde al caso de uso extendido **CDU02 - Visualización de películas por categoría**.

## Estructura de la carpeta

En esta carpeta se incluyen los diagramas del módulo. Cada diagrama debe conservar su archivo editable crudo (`.drawio`) y su versión exportada en vector (`.svg`):

- **Diagramas de Casos de Uso**
- **Diagramas de Actividades**
- **Diagramas de Secuencias**
- **Diagramas de Entidad-Relación** (por cada microservicio involucrado)

## Diagramas del módulo

### Diagramas disponibles

- **Casos de Uso**
  - Archivo editable: [casos-uso-peliculas-categoria.drawio](./casos-uso-peliculas-categoria.drawio)
  - Archivo exportado: [casos-uso-peliculas-categoria.svg](./casos-uso-peliculas-categoria.svg)
- **Diagrama de Actividades**
  - Archivo editable: [actividad-peliculas-categoria.drawio](./actividad-peliculas-categoria.drawio)
  - Archivo exportado: [actividad-peliculas-categoria.svg](./actividad-peliculas-categoria.svg)
- **Diagrama de Secuencias**
  - Archivo editable: [secuencia-peliculas-categoria.drawio](./secuencia-peliculas-categoria.drawio)
  - Archivo exportado: [secuencia-peliculas-categoria.svg](./secuencia-peliculas-categoria.svg)
- **Diagrama Entidad-Relación**
  - Archivo editable: [er_cdu02.drawio](./er_cdu02.drawio)
  - Archivo exportado: [er_cdu02.svg](./er_cdu02.svg)

### Diagramas pendientes

- No hay diagramas pendientes para este módulo.

## CDU02 - Visualización de Películas por Categoría

![Diagrama de Casos de Uso - CDU02 Películas por Categoría](./casos-uso-peliculas-categoria.svg)

![Diagrama de Actividades - CDU02 Películas por Categoría](./actividad-peliculas-categoria.svg)

![Diagrama de Secuencias - CDU02 Películas por Categoría](./secuencia-peliculas-categoria.svg)

![Diagrama Entidad-Relación - CDU02 Películas por Categoría](./er_cdu02.svg)

---

## Tabla CDU02 - Visualizar películas por categoría

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar películas por categoría |
| **Codigo** | CDU02 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta la cartelera disponible y la visualiza segmentada por categorías de proyección. |
| **Precondiciones** | El usuario accede a la plataforma web del cine.<br>La cartelera se encuentra disponible en el sistema. |
| **PostCondiciones** | El sistema muestra las películas clasificadas por Estrenos, Pre-Ventas y Re-Estrenos. |
| **Flujo principal** | 1. El usuario ingresa a la sección de cartelera.<br>2. El sistema obtiene las películas disponibles desde el servicio de cartelera.<br>3. El sistema clasifica las películas por tipo de proyección.<br>4. El sistema muestra las categorías disponibles al usuario.<br>5. El usuario selecciona una categoría para consultar sus películas. |
| **Flujo alterno** | **A1 - Cartelera no disponible**: El sistema no encuentra películas registradas; muestra un mensaje indicando que no hay contenido disponible.<br>**A2 - Error del servicio de cartelera**: El servicio no responde; el sistema muestra un mensaje de error temporal. |
| **Reglas de negocio** | RN01: Toda película debe pertenecer como mínimo a una categoría de proyección.<br>RN02: Las categorías válidas para este módulo son Estrenos, Pre-Ventas y Re-Estrenos.<br>RN03: Solo se muestran películas activas en cartelera. |
| **Reglas de calidad** | RC01: La consulta de cartelera debe responder en un tiempo aceptable para navegación web.<br>RC02: El módulo debe permitir desacoplar la consulta de películas del resto de dominios del sistema. |

---

## Tabla CDU02.1 - Visualizar Estrenos

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar Estrenos |
| **Codigo** | CDU02.1 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta las películas clasificadas como estrenos dentro de la cartelera. |
| **Precondiciones** | El usuario está en la sección de visualización de películas por categoría.<br>Existen películas registradas con categoría Estreno. |
| **PostCondiciones** | El sistema muestra únicamente las películas marcadas como Estrenos. |
| **Flujo principal** | 1. El usuario selecciona la categoría Estrenos.<br>2. El sistema filtra la cartelera por películas de estreno.<br>3. El sistema muestra la lista de estrenos disponibles.<br>4. El usuario visualiza la información básica de cada película. |
| **Flujo alterno** | **A1 - Sin estrenos disponibles**: No existen películas en esta categoría; el sistema muestra un mensaje indicando que no hay estrenos disponibles.<br>**A2 - Datos incompletos**: Una película no tiene toda su información; el sistema muestra solo los datos disponibles sin detener la consulta. |
| **Reglas de negocio** | RN01: Una película se considera estreno cuando su categoría activa es Estreno.<br>RN02: Los estrenos deben mostrarse separados de Pre-Ventas y Re-Estrenos.<br>RN03: No se muestran películas inactivas o fuera de cartelera. |
| **Reglas de calidad** | RC01: El filtrado debe mantener consistencia con los datos del servicio de cartelera.<br>RC02: La interfaz debe permitir identificar claramente la categoría Estrenos. |

---

## Tabla CDU02.2 - Visualizar Pre-Ventas

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar Pre-Ventas |
| **Codigo** | CDU02.2 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta películas disponibles para compra anticipada antes de su estreno o función inicial. |
| **Precondiciones** | El usuario está en la sección de visualización de películas por categoría.<br>Existen películas registradas con categoría Pre-Venta. |
| **PostCondiciones** | El sistema muestra únicamente las películas disponibles en Pre-Venta. |
| **Flujo principal** | 1. El usuario selecciona la categoría Pre-Ventas.<br>2. El sistema filtra la cartelera por películas en preventa.<br>3. El sistema muestra las películas disponibles para compra anticipada.<br>4. El usuario visualiza la información básica de cada película en preventa. |
| **Flujo alterno** | **A1 - Sin preventas disponibles**: No existen películas en esta categoría; el sistema muestra un mensaje indicando que no hay preventas disponibles.<br>**A2 - Preventa vencida**: Una película ya no está disponible para preventa; el sistema la excluye del resultado. |
| **Reglas de negocio** | RN01: Una película en preventa debe tener una fecha de disponibilidad futura o una configuración activa de compra anticipada.<br>RN02: Las Pre-Ventas deben mostrarse separadas de Estrenos y Re-Estrenos.<br>RN03: Solo se muestran preventas vigentes. |
| **Reglas de calidad** | RC01: El sistema debe evitar mostrar preventas vencidas.<br>RC02: La consulta debe validar la vigencia de la categoría con datos actualizados del servicio de cartelera. |

---

## Tabla CDU02.3 - Visualizar Re-Estrenos

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar Re-Estrenos |
| **Codigo** | CDU02.3 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta películas que regresan a cartelera bajo la categoría de re-estreno. |
| **Precondiciones** | El usuario está en la sección de visualización de películas por categoría.<br>Existen películas registradas con categoría Re-Estreno. |
| **PostCondiciones** | El sistema muestra únicamente las películas clasificadas como Re-Estrenos. |
| **Flujo principal** | 1. El usuario selecciona la categoría Re-Estrenos.<br>2. El sistema filtra la cartelera por películas re-estrenadas.<br>3. El sistema muestra la lista de re-estrenos disponibles.<br>4. El usuario visualiza la información básica de cada película. |
| **Flujo alterno** | **A1 - Sin re-estrenos disponibles**: No existen películas en esta categoría; el sistema muestra un mensaje indicando que no hay re-estrenos disponibles.<br>**A2 - Película fuera de cartelera**: Una película marcada como re-estreno ya no está activa; el sistema la excluye del resultado. |
| **Reglas de negocio** | RN01: Una película se considera re-estreno cuando vuelve a cartelera después de haber sido exhibida previamente.<br>RN02: Los Re-Estrenos deben mostrarse separados de Estrenos y Pre-Ventas.<br>RN03: Solo se muestran re-estrenos activos en cartelera. |
| **Reglas de calidad** | RC01: El sistema debe mantener consistencia entre categoría y estado activo de cartelera.<br>RC02: La interfaz debe permitir diferenciar los Re-Estrenos del resto de categorías. |
