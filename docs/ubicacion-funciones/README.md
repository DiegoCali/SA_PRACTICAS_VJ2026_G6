# Documentación de Caso de Uso Extendido

Esta carpeta corresponde al caso de uso **CDU01 - Selección de Ubicación y Funciones**.

## Estructura de la carpeta

En esta carpeta se deben incluir los siguientes diagramas. Para cada uno se debe subir el archivo editable crudo y su respectiva versión exportada en vector (`.svg` o `.png`):

- [x] **Diagramas de Casos de Uso** - `seleccion_ubicacion_funciones.drawio` / `seleccion_ubicacion_funciones.png`
- [ ] **Diagramas de Escenarios** (si aplica)
- [ ] **Diagramas de Actividades**
- [ ] **Diagramas de Secuencias**
- [x] **Diagramas de Entidad-Relación** - `er_cdu01.drawio` / `er_cdu01.svg` (pendiente exportar imagen)

> **Herramienta utilizada:** Los diagramas de este módulo fueron elaborados con **draw.io**. El archivo editable crudo tiene extensión `.drawio` y puede abrirse en [draw.io](https://app.diagrams.net/) o en el plugin draw.io para VS Code. La imagen exportada se encuentra como `seleccion_ubicacion_funciones.png`.

---

## CDU01 - Selección de Ubicación y Funciones

#### Diagrama de Casos de Uso CDU01

![diagrama_CDU01](seleccion_ubicacion_funciones.svg)

---

## CDU01.1 - Seleccionar ciudad

| Campo             | Detalle                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nombre            | Seleccionar ciudad                                                                                                                                                                                                                                                                                                                                                                                                         |
| Código            | CDU01.1                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Actores           | Usuario                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Descripción       | Permite al usuario elegir la ciudad en la que desea buscar cines y funciones. El sistema carga dinámicamente el listado de ciudades disponibles y filtra el contenido al confirmar la selección.                                                                                                                                                                                                                           |
| Precondiciones    | El usuario accede a la plataforma FilmStars.                                                                                                                                                                                                                                                                                                                                                                               |
| Postcondiciones   | Ciudad seleccionada.<br>El sistema muestra los cines disponibles (CDU01.2).                                                                                                                                                                                                                                                                                                                                                |
| Flujo principal   | 1. El usuario accede a la pantalla principal.<br>2. El sistema muestra un listado de ciudades disponibles.<br>3. El usuario selecciona su ciudad.<br>4. El sistema valida que existen cines activos en esa ciudad.<br>5. El sistema carga y muestra los cines disponibles.                                                                                                                                                 |
| Flujo alterno     | **FA1 - Sin cines en la ciudad:**<br>1. El sistema detecta que no hay cines registrados.<br>2. Muestra el mensaje "No hay cines disponibles en esta ciudad por el momento."<br>3. El usuario puede seleccionar otra ciudad.<br><br>**FE1 - Error al cargar ciudades:**<br>1. El servicio no responde.<br>2. El sistema muestra "No fue posible cargar las ciudades. Intente de nuevo."<br>3. Se ofrece botón de reintento. |
| Reglas de negocio | Solo se deben mostrar ciudades donde exista al menos un cine registrado y activo en el sistema.                                                                                                                                                                                                                                                                                                                            |
| Reglas de calidad | El listado de ciudades debe cargarse en menos de 2 segundos.                                                                                                                                                                                                                                                                                                                                                               |

---

## CDU01.2 - Ver cines disponibles

| Campo             | Detalle                                                                                                                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nombre            | Ver cines disponibles                                                                                                                                                                                                                                                                     |
| Código            | CDU01.2                                                                                                                                                                                                                                                                                   |
| Actores           | Usuario                                                                                                                                                                                                                                                                                   |
| Descripción       | Tras seleccionar una ciudad, el sistema muestra los cines activos en esa localidad con su nombre, dirección y número de funciones disponibles.                                                                                                                                            |
| Precondiciones    | CDU01.1 completado: ciudad seleccionada.                                                                                                                                                                                                                                                  |
| Postcondiciones   | El usuario puede ver los cines disponibles y seleccionar uno para consultar sus funciones (CDU01.3).                                                                                                                                                                                      |
| Flujo principal   | 1. El sistema recupera los cines asociados a la ciudad seleccionada.<br>2. El sistema muestra una tarjeta por cada cine con nombre, dirección y cantidad de funciones activas.<br>3. El usuario selecciona un cine.<br>4. El sistema navega a la vista de horarios y funciones (CDU01.3). |
| Flujo alterno     | **FA1 - Cine sin funciones activas:**<br>1. El cine aparece listado con la indicación "Sin funciones disponibles hoy".<br><br>**FE1 - Error al cargar cines:**<br>1. El servicio no responde.<br>2. El sistema muestra "No se pudo obtener la información de cines. Intente de nuevo."    |
| Reglas de negocio | Solo se listan cines activos que tengan al menos una función programada.                                                                                                                                                                                                                  |
| Reglas de calidad | La lista de cines debe renderizarse en menos de 3 segundos.                                                                                                                                                                                                                               |

---

## CDU01.3 - Ver horarios y funciones

| Campo             | Detalle                                                                                                                                                                                                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nombre            | Ver horarios y funciones                                                                                                                                                                                                                                                                                                                                 |
| Código            | CDU01.3                                                                                                                                                                                                                                                                                                                                                  |
| Actores           | Usuario                                                                                                                                                                                                                                                                                                                                                  |
| Descripción       | Muestra al usuario todas las funciones programadas en el cine seleccionado, agrupadas por película e incluyendo tipo de proyección (Estreno, Pre-venta, Re-estreno), sala y horario.                                                                                                                                                                     |
| Precondiciones    | CDU01.2 completado: cine seleccionado.                                                                                                                                                                                                                                                                                                                   |
| Postcondiciones   | El usuario puede seleccionar una función para ver su detalle (CDU01.4) o aplicar filtros opcionales sobre el listado.                                                                                                                                                                                                                                           |
| Flujo principal   | 1. El sistema recupera las funciones activas del cine seleccionado.<br>2. El sistema agrupa las funciones por película.<br>3. Para cada película se muestran los horarios disponibles, sala y tipo de proyección.<br>4. El usuario selecciona una función específica.<br>5. El sistema navega al detalle de la función (CDU01.4).<br>*El usuario puede filtrar el listado por fecha o tipo de proyección (Estreno, Pre-venta, Re-estreno) en cualquier momento; la lista se actualiza en tiempo real sin abandonar esta vista.* |
| Flujo alterno     | **FA1 - Sin funciones para la fecha:**<br>1. El sistema muestra "No hay funciones disponibles para la fecha seleccionada."<br>2. Se sugiere al usuario seleccionar otra fecha.<br><br>**FE1 - Error al cargar funciones:**<br>1. El servicio de cartelera no responde.<br>2. El sistema muestra "No fue posible cargar las funciones. Intente de nuevo." |
| Reglas de negocio | Solo se muestran funciones con fecha y hora posterior al momento actual.<br>Las funciones ya iniciadas no aparecen en el listado.                                                                                                                                                                                                                        |
| Reglas de calidad | El listado debe reflejar el estado real con un desfase máximo de 30 segundos.                                                                                                                                                                                                                                                                            |

---

## CDU01.4 - Ver detalle de función

| Campo             | Detalle                                                                                                                                                                                                                                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nombre            | Ver detalle de función                                                                                                                                                                                                                                                                                                                                            |
| Código            | CDU01.4                                                                                                                                                                                                                                                                                                                                                           |
| Actores           | Usuario                                                                                                                                                                                                                                                                                                                                                           |
| Descripción       | Muestra la información completa de una función seleccionada: película, clasificación, duración, sala, horario, tipo de proyección y disponibilidad general de asientos. Desde aquí el usuario puede continuar al módulo de selección de asientos.                                                                                                                 |
| Precondiciones    | El usuario ha seleccionado una función en CDU01.3.                                                                                                                                                                                                                                                                                                                |
| Postcondiciones   | El usuario cuenta con la información completa de la función y puede avanzar al módulo de selección de asientos.                                                                                                                                                                                                                                                   |
| Flujo principal   | 1. El sistema carga la información detallada de la función.<br>2. El sistema muestra título de película, sinopsis breve, clasificación, duración, sala, horario y tipo de proyección.<br>3. El sistema indica la disponibilidad general de asientos (disponibles vs. ocupados).<br>4. El usuario confirma su interés y avanza al módulo de selección de asientos. |
| Flujo alterno     | **FA1 - Función agotada:**<br>1. El sistema muestra el estado "Agotado" en la función.<br>2. El botón para continuar se deshabilita.<br><br>**FE1 - Error al cargar detalle:**<br>1. El sistema muestra "No se pudo cargar la información de la función. Intente de nuevo."                                                                                       |
| Reglas de negocio | Si la función ya inició (hora actual mayor a la hora de la función), el sistema no permite continuar a la compra y debe indicarlo visualmente.                                                                                                                                                                                                                    |
| Reglas de calidad | El detalle debe cargarse en menos de 2 segundos.                                                                                                                                                                                                                                                                                                                  |

---



---

## Diagrama Entidad-Relación - Servicio CDU01

> Motor: **PostgreSQL**. El servicio CDU01 es dueño de las tablas `Ciudad`, `Cine`, `Sala` y `Funcion`. La entidad `Pelicula` pertenece al servicio CDU02; `pelicula_id` en `Funcion` es una **referencia lógica entre servicios** (no una FK real de base de datos — la integridad se garantiza a nivel de aplicación). Archivo editable: `er_cdu01.drawio` (draw.io).

![er_cdu01](er_cdu01.svg)

### Script SQL propuesto (PostgreSQL)

```sql
-- CDU01: Servicio de Ubicación y Funciones — FilmStars
-- Motor: PostgreSQL

CREATE TYPE tipo_sala AS ENUM ('2D', '3D', 'IMAX', 'VIP');
CREATE TYPE tipo_proyeccion AS ENUM ('ESTRENO', 'PRE_VENTA', 'RE_ESTRENO');

CREATE TABLE Ciudad (
    id          SERIAL          PRIMARY KEY,
    nombre      VARCHAR(100)    NOT NULL,
    pais        VARCHAR(100)    NOT NULL DEFAULT 'Guatemala',
    activo      BOOLEAN         NOT NULL DEFAULT TRUE
);

CREATE TABLE Cine (
    id          SERIAL          PRIMARY KEY,
    ciudad_id   INT             NOT NULL REFERENCES Ciudad(id),
    nombre      VARCHAR(150)    NOT NULL,
    direccion   VARCHAR(255)    NOT NULL,
    activo      BOOLEAN         NOT NULL DEFAULT TRUE
);

CREATE TABLE Sala (
    id          SERIAL          PRIMARY KEY,
    cine_id     INT             NOT NULL REFERENCES Cine(id),
    nombre      VARCHAR(50)     NOT NULL,
    capacidad   INT             NOT NULL,
    tipo_sala   tipo_sala       NOT NULL
);

CREATE TABLE Funcion (
    id               SERIAL           PRIMARY KEY,
    sala_id          INT              NOT NULL REFERENCES Sala(id),
    pelicula_id      INT              NOT NULL, -- Ref. lógica al servicio CDU02 (sin FK real)
    fecha_hora       TIMESTAMP        NOT NULL,
    tipo_proyeccion  tipo_proyeccion  NOT NULL,
    precio           DECIMAL(10,2)    NOT NULL,
    activo           BOOLEAN          NOT NULL DEFAULT TRUE
);
```

---