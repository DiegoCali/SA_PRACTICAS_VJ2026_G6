# Documentación de Caso de Uso Extendido

Esta carpeta corresponde al caso de uso extendido **CDU03 - Visualización de películas por categoría y catálogo paginado**.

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

### Diagramas del catálogo paginado

- El diagrama de casos de uso incorpora **CDU03.4 - Paginar cartelera** y **CDU03.5 - Filtrar catálogo paginado**.
- Los diagramas de actividad y secuencia representan la solicitud de páginas desde el frontend hacia el API Gateway.

## CDU03 - Visualización de Películas por Categoría

![Diagrama de Casos de Uso - CDU03 Películas por Categoría](./casos-uso-peliculas-categoria.svg)

![Diagrama de Actividades - CDU03 Películas por Categoría](./actividad-peliculas-categoria.svg)

![Diagrama de Secuencias - CDU03 Películas por Categoría](./secuencia-peliculas-categoria.svg)

![Diagrama Entidad-Relación - CDU03 Películas por Categoría](./er_cdu02.svg)

---

## Tabla CDU03 - Visualizar películas por categoría

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar películas por categoría |
| **Codigo** | CDU03 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta la cartelera disponible y la visualiza segmentada por categorías de proyección usando consultas paginadas al backend. |
| **Precondiciones** | El usuario accede a la plataforma web del cine.<br>La cartelera se encuentra disponible en el sistema. |
| **PostCondiciones** | El sistema muestra una página de películas clasificadas por Estrenos, Pre-Ventas y Re-Estrenos, junto con el total de resultados y controles de navegación. |
| **Flujo principal** | 1. El usuario ingresa a la sección de cartelera.<br>2. El frontend solicita `GET /peliculas` con `page=1` y `per_page=10`.<br>3. El API Gateway delega la consulta al servicio `peliculas-categoria-service` mediante gRPC.<br>4. El servicio consulta únicamente el segmento solicitado con `skip` y `take` en TypeORM.<br>5. El sistema devuelve películas, total, página actual, tamaño de página y total de páginas.<br>6. El frontend renderiza los resultados y los controles de paginación. |
| **Flujo alterno** | **A1 - Cartelera no disponible**: El sistema no encuentra películas registradas; muestra un mensaje indicando que no hay contenido disponible.<br>**A2 - Error del servicio de cartelera**: El servicio no responde; el sistema muestra un mensaje de error temporal. |
| **Reglas de negocio** | RN01: Toda película debe pertenecer como mínimo a una categoría de proyección.<br>RN02: Las categorías válidas para este módulo son Estrenos, Pre-Ventas y Re-Estrenos.<br>RN03: Solo se muestran películas activas en cartelera.<br>RN04: El cliente no debe descargar todo el catálogo para paginar localmente. |
| **Reglas de calidad** | RC01: La consulta de cartelera debe responder en un tiempo aceptable para navegación web.<br>RC02: El módulo debe permitir desacoplar la consulta de películas del resto de dominios del sistema.<br>RC03: La vista debe mostrar como máximo 10 películas por página. |

---

## Tabla CDU03.1 - Visualizar Estrenos

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar Estrenos |
| **Codigo** | CDU03.1 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta las películas clasificadas como estrenos dentro de la cartelera. |
| **Precondiciones** | El usuario está en la sección de visualización de películas por categoría.<br>Existen películas registradas con categoría Estreno. |
| **PostCondiciones** | El sistema muestra únicamente las películas marcadas como Estrenos. |
| **Flujo principal** | 1. El usuario selecciona la categoría Estrenos.<br>2. El sistema filtra la cartelera por películas de estreno.<br>3. El sistema muestra la lista de estrenos disponibles.<br>4. El usuario visualiza la información básica de cada película. |
| **Flujo alterno** | **A1 - Sin estrenos disponibles**: No existen películas en esta categoría; el sistema muestra un mensaje indicando que no hay estrenos disponibles.<br>**A2 - Datos incompletos**: Una película no tiene toda su información; el sistema muestra solo los datos disponibles sin detener la consulta. |
| **Reglas de negocio** | RN01: Una película se considera estreno cuando su categoría activa es Estreno.<br>RN02: Los estrenos deben mostrarse separados de Pre-Ventas y Re-Estrenos.<br>RN03: No se muestran películas inactivas o fuera de cartelera. |
| **Reglas de calidad** | RC01: El filtrado debe mantener consistencia con los datos del servicio de cartelera.<br>RC02: La interfaz debe permitir identificar claramente la categoría Estrenos. |

---

## Tabla CDU03.2 - Visualizar Pre-Ventas

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar Pre-Ventas |
| **Codigo** | CDU03.2 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta películas disponibles para compra anticipada antes de su estreno o función inicial. |
| **Precondiciones** | El usuario está en la sección de visualización de películas por categoría.<br>Existen películas registradas con categoría Pre-Venta. |
| **PostCondiciones** | El sistema muestra únicamente las películas disponibles en Pre-Venta. |
| **Flujo principal** | 1. El usuario selecciona la categoría Pre-Ventas.<br>2. El sistema filtra la cartelera por películas en preventa.<br>3. El sistema muestra las películas disponibles para compra anticipada.<br>4. El usuario visualiza la información básica de cada película en preventa. |
| **Flujo alterno** | **A1 - Sin preventas disponibles**: No existen películas en esta categoría; el sistema muestra un mensaje indicando que no hay preventas disponibles.<br>**A2 - Preventa vencida**: Una película ya no está disponible para preventa; el sistema la excluye del resultado. |
| **Reglas de negocio** | RN01: Una película en preventa debe tener una fecha de disponibilidad futura o una configuración activa de compra anticipada.<br>RN02: Las Pre-Ventas deben mostrarse separadas de Estrenos y Re-Estrenos.<br>RN03: Solo se muestran preventas vigentes. |
| **Reglas de calidad** | RC01: El sistema debe evitar mostrar preventas vencidas.<br>RC02: La consulta debe validar la vigencia de la categoría con datos actualizados del servicio de cartelera. |

---

## Tabla CDU03.3 - Visualizar Re-Estrenos

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Visualizar Re-Estrenos |
| **Codigo** | CDU03.3 |
| **Actores** | Usuario |
| **Descripcion** | El usuario consulta películas que regresan a cartelera bajo la categoría de re-estreno. |
| **Precondiciones** | El usuario está en la sección de visualización de películas por categoría.<br>Existen películas registradas con categoría Re-Estreno. |
| **PostCondiciones** | El sistema muestra únicamente las películas clasificadas como Re-Estrenos. |
| **Flujo principal** | 1. El usuario selecciona la categoría Re-Estrenos.<br>2. El sistema filtra la cartelera por películas re-estrenadas.<br>3. El sistema muestra la lista de re-estrenos disponibles.<br>4. El usuario visualiza la información básica de cada película. |
| **Flujo alterno** | **A1 - Sin re-estrenos disponibles**: No existen películas en esta categoría; el sistema muestra un mensaje indicando que no hay re-estrenos disponibles.<br>**A2 - Película fuera de cartelera**: Una película marcada como re-estreno ya no está activa; el sistema la excluye del resultado. |
| **Reglas de negocio** | RN01: Una película se considera re-estreno cuando vuelve a cartelera después de haber sido exhibida previamente.<br>RN02: Los Re-Estrenos deben mostrarse separados de Estrenos y Pre-Ventas.<br>RN03: Solo se muestran re-estrenos activos en cartelera. |
| **Reglas de calidad** | RC01: El sistema debe mantener consistencia entre categoría y estado activo de cartelera.<br>RC02: La interfaz debe permitir diferenciar los Re-Estrenos del resto de categorías. |

---

## Tabla CDU03.4 - Paginar cartelera

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Paginar cartelera |
| **Codigo** | CDU03.4 |
| **Actores** | Usuario |
| **Descripcion** | Permite navegar el catálogo de películas por páginas calculadas en el servidor. |
| **Precondiciones** | Existen películas activas en la cartelera.<br>El frontend tiene acceso al API Gateway. |
| **PostCondiciones** | El usuario visualiza la página solicitada, el total de películas y el número total de páginas. |
| **Flujo principal** | 1. El usuario abre la cartelera o selecciona un número de página.<br>2. El frontend envía `page` y `per_page=10` a `GET /peliculas`.<br>3. El API Gateway envía los mismos parámetros por gRPC a `GetPeliculas`.<br>4. `PeliculaService.findPaginated()` calcula `skip` y `take`.<br>5. La base de datos devuelve solo los registros de la página solicitada.<br>6. El frontend actualiza la URL y la lista sin paginar localmente. |
| **Flujo alterno** | **A1 - Página inválida**: Si la página no es válida, el backend normaliza el valor mínimo a 1.<br>**A2 - Página sin resultados**: El sistema muestra un estado vacío sin romper los controles. |
| **Reglas de negocio** | RN01: `per_page` debe ser 10 en la vista de usuario.<br>RN02: La respuesta debe incluir `total`, `page`, `per_page` y `total_pages`. |
| **Reglas de calidad** | RC01: La consulta no debe transferir el catálogo completo.<br>RC02: La navegación debe conservar los parámetros de filtro activos. |

## Tabla CDU03.5 - Filtrar catálogo paginado

| Campo | Detalle |
| ----- | ------- |
| **Nombre** | Filtrar catálogo paginado |
| **Codigo** | CDU03.5 |
| **Actores** | Usuario |
| **Descripcion** | Permite combinar paginación con filtros de categoría, género y búsqueda textual. |
| **Precondiciones** | El usuario está en la sección de cartelera. |
| **PostCondiciones** | El sistema muestra la primera página del subconjunto filtrado y recalcula los totales. |
| **Flujo principal** | 1. El usuario selecciona una categoría, género o escribe una búsqueda.<br>2. El frontend reinicia `page` y conserva los filtros en la URL.<br>3. El backend aplica los filtros en la consulta de base de datos.<br>4. El sistema devuelve los resultados paginados y sus metadatos.<br>5. El usuario puede navegar entre páginas sin perder filtros. |
| **Flujo alterno** | **A1 - Sin coincidencias**: El sistema muestra un mensaje indicando que no se encontraron películas con esos filtros.<br>**A2 - Error de consulta**: El frontend muestra un error temporal y permite recargar. |
| **Reglas de negocio** | RN01: `categoria` acepta las categorías de proyección soportadas por la base de datos.<br>RN02: `genero` filtra por género activo.<br>RN03: `q` busca coincidencias en el título de la película. |
| **Reglas de calidad** | RC01: Cambiar filtros debe reiniciar la página para evitar páginas fuera de rango.<br>RC02: La respuesta debe mantenerse consistente con el total del subconjunto filtrado. |

## Contrato de Consulta Paginada

### API Gateway REST

```http
GET /peliculas?page=1&per_page=10&categoria=estreno&genero=Acción&q=matrix
```

Parámetros soportados:

| Parámetro | Uso |
|---|---|
| `page` | Número de página solicitado. |
| `per_page` | Cantidad de películas por página; la vista de usuario envía 10. |
| `categoria` | Filtro por tipo de proyección. |
| `genero` | Filtro por género. |
| `q` | Búsqueda textual por título. |

Respuesta:

```json
{
  "peliculas": [],
  "total": 0,
  "page": 1,
  "per_page": 10,
  "total_pages": 0
}
```

### gRPC

El contrato está definido en `src/protobufs/peliculas-categoria-service.proto`:

- `GetPeliculas(GetPeliculasRequest) returns (GetPeliculasResponse)`
- `GetGeneros(GetGenerosRequest) returns (GetGenerosResponse)`
- `GetPeliculaById(GetPeliculaByIdRequest) returns (Pelicula)`
