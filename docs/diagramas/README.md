# Diagramas del Sistema

Esta carpeta contiene los diagramas arquitectónicos y de procesos del sistema general.

## Estructura de la carpeta

Por cada diagrama documentado en esta carpeta, se deberá guardar obligatoriamente un par de archivos: el archivo fuente en `.drawio` y su versión exportada en `.svg`.

## Asignación de Diagramas

- **Diagrama Lógico:** Responsable: **Kimberly**
- **Diagrama de Procesos:** Responsable: **Diego Josué**
- **Diagrama de Componentes (PIM):** Responsable: **Josué**
- **Diagrama de Despliegue:** Responsable: **Gabriel**
- **Diagrama de Componentes (PSM):** Responsable: **Diego Cali**
- **Diagrama de Arquitectura General (Bloques):** Responsable: **Dereck**

## Diagramas disponibles

## Cobertura de Diagramas Arquitectónicos

Los diagramas arquitectónicos cubren las capacidades principales del sistema:

- Integración de Docker Hub como registry público de imágenes.
- Pipeline CI/CD con fases de tests, build & push y deploy por pull.
- VMs separadas para presentación, negocio y datos.
- Restricción de infraestructura inmutable: los compose productivos usan `image`, no `build`.
- Catálogo paginado y caso de uso de carga masiva CSV.

El detalle operativo del flujo CI/CD y el despliegue por VMs se documenta en [DEVOPS.md](../DEVOPS.md).

### Vista de Procesos

Vista general del modelo 4+1 basada en los diagramas de actividad y secuencia de los módulos. Resume la integración de los procesos principales del sistema FilmStars.

- Archivo editable: [vista_procesos.drawio](./vista_procesos.drawio)
- Archivo exportado: [vista_procesos.svg](./vista_procesos.svg)

![Vista de Procesos - FilmStars](./vista_procesos.svg)

### Vista de Casos de Uso

La vista de casos de uso muestra los escenarios principales del sistema desde la perspectiva de interacción con el usuario.
Debe actualizarse para incluir **Paginar cartelera**, **Filtrar catálogo paginado** y **Carga masiva de películas desde CSV**.

- Archivo editable: [VistaMasUno.drawio](./VistaMasUno.drawio)
- Archivo exportado: [VistaMasUno.svg](./VistaMasUno.svg)

![Vista de Casos de Uso](./VistaMasUno.svg)

### Vista Lógica

La vista lógica documenta la organización conceptual del sistema y la relación entre los módulos principales.
Debe reflejar el servicio de películas como dueño del catálogo paginado y la futura responsabilidad de importación CSV.

- Archivo editable: [Vista-logica.drawio](./Vista-logica.drawio)
- Archivo exportado: [Vista-logica.svg](./Vista-logica.svg)

![Vista Lógica](./Vista-logica.svg)

### Diagrama de Componentes

El diagrama de componentes presenta los bloques de software principales y sus relaciones dentro de la arquitectura del sistema.
Debe incorporar GitHub Actions, Docker Hub, API Gateway, servicios backend, RabbitMQ y bases de datos por dominio.

- Archivo editable: [diagrama_componentes.drawio](./diagrama_componentes.drawio)
- Archivo exportado: [diagrama_componentes.svg](./diagrama_componentes.svg)

![Diagrama de Componentes](./diagrama_componentes.svg)

### Vista Física

La vista física representa la distribución de los elementos físicos y de despliegue del sistema.
Debe mostrar las VMs de presentación, negocio y datos, junto con la descarga de imágenes desde Docker Hub mediante `docker compose pull`.

- Archivo editable: [VistaFisica.drawio](./VistaFisica.drawio)
- Archivo exportado: [VistaFisica.svg](./VistaFisica.svg)

![Vista Física](./VistaFisica.svg)

### Vista 4+1

La vista 4+1 integra las perspectivas principales de arquitectura para relacionar escenarios, lógica, procesos, desarrollo y despliegue.
Debe actualizarse con los escenarios de práctica 4: carga masiva CSV, paginación de catálogo y despliegue inmutable.

- Archivo editable: [VistaCuatroMasUno.drawio](./VistaCuatroMasUno.drawio)
- Archivo exportado: [VistaCuatroMasUno.svg](./VistaCuatroMasUno.svg)

![Vista 4+1](./VistaCuatroMasUno.svg)

### Comparación de Arquitectura

Diagrama comparativo entre arquitectura síncrona y asíncrona.

- Archivo editable: [Comparacion.drawio](./Comparacion.drawio)
- Archivo exportado: [Comparacion.svg](./Comparacion.svg)

![Comparación de Arquitectura](./Comparacion.svg)
