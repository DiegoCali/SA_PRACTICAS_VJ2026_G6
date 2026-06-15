# Práctica 3: FilmStars

**Curso:** Software Avanzado  
**Periodo:** Vacaciones de Junio 2026  
**Universidad:** Universidad San Carlos de Guatemala  
**Facultad:** Facultad de Ingeniería  
**Carrera:** Ingeniería en Ciencias y Sistemas  
**Ponderación:** 3 pts  

---

## Índice

1. [Descripción del problema](#descripción-del-problema)
2. [Alcance del sistema](#alcance-del-sistema)
3. [Requisitos de Automatización](#requisitos-de-automatización-nuevo)
4. [Requisitos y restricciones](#requisitos-y-restricciones)
5. [Requisitos Técnicos y de Arquitectura](#requisitos-técnicos-y-de-arquitectura)
6. [Entregables Requeridos](#entregables-requeridos)
7. [Herramientas permitidas](#herramientas-permitidas)
8. [Cronograma](#cronograma)
9. [Consideraciones](#consideraciones)

---

## Descripción del problema

Una importante cadena de cines desea modernizar su plataforma digital para permitir la venta de boletos en línea. El sistema debe ser capaz de gestionar picos altos de demanda de manera eficiente, garantizando que no ocurran condiciones de carrera al seleccionar asientos de forma simultánea, y evitando la pérdida de transacciones financieras ante caídas del sistema.

Para cumplir con estos atributos de calidad, el departamento de ingeniería ha determinado que el sistema se construirá bajo un enfoque de Arquitectura Orientada a Servicios (SOA). La comunicación crítica entre servicios debe gestionarse obligatoriamente de forma asíncrona, utilizando un middleware de mensajería basado en colas.

En la práctica anterior, se diseñó la arquitectura base para el sistema de reserva y venta de boletos de cine bajo un enfoque Orientado a Servicios (SOA). Para esta segunda iteración, el objetivo principal es trasladar el diseño a un sistema de software completamente funcional, elevando los estándares de calidad en la construcción del código e implementando el esquema de seguridad para el control de acceso.

El desarrollo de esta fase exige la aplicación rigurosa de los Principios SOLID de diseño orientado a objetos. Esto garantizará que los servicios, como cartelera, usuarios o pagos, sean tolerantes al cambio, fáciles de mantener y probar de forma aislada. Asimismo, se debe asegurar la frontera del sistema implementando autenticación basada en claims mediante JWT.

En las iteraciones anteriores, se diseñó la arquitectura base SOA y se construyó el flujo central de cara al cliente, incluyendo compra de boletos y autenticación, utilizando contenedores Docker. No obstante, una plataforma comercial requiere de un gobierno operativo robusto y de un flujo de entrega de código que garantice la estabilidad del sistema ante cambios continuos en producción.

---

## Alcance del sistema

El sistema final entregado debe fusionar las capacidades de la práctica anterior con los nuevos componentes de seguridad.

### 1. Módulo de Autenticación y Sesión

- **Registro de usuarios:** formulario con validaciones en el frontend y persistencia segura, incluyendo contraseñas encriptadas en la base de datos.
- **Inicio de sesión:** validación de credenciales en el servicio de usuarios.
- **Emisión y gestión de JWT:** tras un login exitoso, el backend debe firmar y retornar un token JWT que almacene los claims esenciales del usuario, por ejemplo:
  - ID
  - Nombre
  - Rol

El frontend debe capturar y enviar este token en la cabecera HTTP:

```http
Authorization: Bearer <token>
```

Esto permitirá acceder a rutas protegidas, como el flujo de compra y selección de asientos.

### 2. Selección de Ubicación y Funciones

- El usuario debe poder seleccionar su ciudad para visualizar dinámicamente los cines y los horarios o funciones disponibles en dicha localidad.

### 3. Visualización de películas por categoría

- Clasificación y despliegue de la cartelera segmentada según el tipo de proyección:
  - Estrenos
  - Pre-ventas
  - Re-estrenos

### 4. Selección de Asientos en Tiempo Real

- Mapa interactivo de la sala para la función seleccionada.
- Se debe mapear visualmente el estado de cada asiento:
  - Disponible
  - Ocupado
  - Seleccionado o bloqueado temporalmente

### 5. Flujo de Compra de Boleto

- Procesamiento del flujo desde que se confirma la selección de asientos.
- Envío a la cola de mensajería para validación.
- Procesamiento del pago simulado.
- Emisión del boleto final.

### 6. Módulo Administrativo (NUEVO)

El sistema debe incorporar un Panel de Administración web exclusivo para usuarios con rol de administrador (**Rol: Admin**), el cual debe permitir operaciones CRUD sobre las siguientes entidades:

- **Gestión de Cines y Salas:** configuración de sedes físicas, número de salas y su respectivo mapa base de asientos.
- **Gestión de Horarios y Funciones:** asignación de películas a salas específicas en horarios determinados, definiendo si la función corresponde a:
  - Estreno
  - Pre-venta
  - Re-estreno

### 7. Restricciones de Acceso End-to-End (NUEVO)

- Tanto las rutas del frontend como los endpoints del backend SOA dedicados a la administración deben validar de forma estricta que el JWT de la sesión pertenezca a un administrador legítimo.
- Queda prohibido permitir que un usuario común interactúe con estas vistas o APIs.

---

## Requisitos de Automatización (NUEVO)

### 1. Estrategia de Testing

#### Pruebas Unitarias

Se exige el desarrollo de pruebas unitarias automatizadas en el backend para validar de manera aislada la lógica de negocio.

Ejemplos:

- Reglas de negocio para evitar reservas duplicadas.
- Cálculo de precios por tipo de función.
- Validación de tokens.

#### Métrica de Cobertura

El conjunto de pruebas unitarias debe alcanzar de forma obligatoria un mínimo del **75% de cobertura de código** en los componentes principales de lógica de negocio del backend.

Los reportes de cobertura deben ser legibles y generados por herramientas nativas del ecosistema, por ejemplo:

- Jest/Mocha para TypeScript.
- PyTest para Python.
- Go Test con `-coverprofile` para Go.

### 2. CI/CD y Despliegue Multi-Entorno

Se debe configurar un pipeline de CI/CD utilizando herramientas como GitHub Actions, el cual constará de las siguientes fases automatizadas ante cada evento de Merge/Pull Request a la rama de producción.

#### Fase de Integración (CI)

- Descarga de dependencias y compilación del proyecto.
- Ejecución automatizada de la suite de pruebas unitarias.
- Control de calidad:
  - Si la cobertura es menor al 75%.
  - Si alguna prueba falla.

En cualquiera de estos casos, el pipeline debe detenerse inmediatamente e impedir el despliegue.

#### Fase de Despliegue (CD) - Multi-Entorno

##### Entorno de Producción en la Nube (AWS)

Si la fase de CI es exitosa, el pipeline debe:

- Empaquetar automáticamente las imágenes de Docker.
- Subirlas a un registro como DockerHub.
- Desplegarlas en AWS utilizando servicios como:
  - AWS EC2
  - ECS
  - Docker Compose en la nube

La aplicación en AWS debe ser 100% accesible mediante una URL pública.

##### Entorno de Réplica Local

El repositorio debe mantener actualizado el archivo `docker-compose.yml` para que cualquier evaluador o desarrollador pueda replicar exactamente el entorno productivo de AWS de manera local en su máquina con un solo comando.

---

## Requisitos y restricciones

Cada dominio conceptual debe modelarse como servicio independiente con su propio almacenamiento o lógica de acceso a datos.

Dominios principales:

- Usuario
- Películas/Cartelera
- Reservas/Asientos
- Pagos

Los procesos donde la concurrencia sea crítica deben desacoplarse mediante un bróker de mensajería. Las peticiones no deben bloquear el hilo principal de la aplicación. En su lugar, deben entrar a una cola y ser procesadas por consumidores independientes.

Esta práctica **NO** consiste únicamente en la entrega de endpoints o APIs en el backend. Se requiere obligatoriamente una aplicación web funcional de extremo a extremo (**End-to-End**), lo que incluye una interfaz de usuario frontend interactiva e integrada con los servicios mediante consumo de APIs.

---

## Requisitos Técnicos y de Arquitectura

### 1. Principios SOLID

Los estudiantes deberán demostrar de forma explícita en su código fuente la aplicación de los siguientes principios:

#### S - Single Responsibility Principle

Cada clase, controlador o servicio de backend debe tener una única razón para cambiar.

Ejemplo:

- Separar la lógica de negocio de la reserva.
- Separar la lógica de persistencia de datos.
- Separar el envío a la cola de mensajería.

#### O - Open/Closed Principle

El software debe estar abierto para su extensión, pero cerrado para su modificación.

Ejemplo:

- El sistema de cálculo de precios según el tipo de función debe permitir añadir nuevas reglas sin modificar las clases existentes.

Tipos de función:

- Estreno
- Pre-venta
- Re-estreno

#### L - Liskov Substitution Principle

Las clases derivadas deben poder sustituir a sus clases base sin alterar el comportamiento del programa.

#### I - Interface Segregation Principle

Los clientes no deben ser obligados a depender de interfaces o métodos que no utilizan.

#### D - Dependency Inversion Principle

Los módulos de alto nivel no deben depender de módulos de bajo nivel. Ambos deben depender de abstracciones.

Se debe hacer uso estricto de interfaces para desacoplar:

- Controladores de servicios.
- Servicios de repositorios de datos.

### 2. Uso de contenedores

#### Dockerfiles

Cada componente independiente de la arquitectura debe poseer su propio archivo `Dockerfile` optimizado.

Componentes esperados:

- Frontend web.
- Servicios del backend SOA.
- Bases de datos, si requieren inicialización personalizada.

#### Docker Compose

Se exige la creación de un archivo `docker-compose.yml` en la raíz del proyecto que permita orquestar e inicializar la topología completa del sistema con un único comando:

```bash
docker compose up --build
```

Este archivo debe empaquetar y levantar:

- Contenedor del frontend.
- Contenedores de servicios backend SOA.
- Broker de mensajería configurado con sus respectivas colas.
- Instancias de las bases de datos correspondientes.

---

## Entregables Requeridos

### 1. Código Fuente e Implementación

- **Repositorio de Código (GitHub/GitLab):** proyecto organizado de manera limpia con un archivo `.md` explicativo que incluya los pasos detallados para levantar tanto el frontend como el backend y el entorno con Docker Compose.
- **Archivos de Configuración Docker:** inclusión de todos los `Dockerfile` y el script `docker-compose.yml` completamente funcional.
- **Scripts de CI/CD:** archivo de configuración del pipeline.
- **Evidencia de Cobertura:** captura de pantalla o logs del pipeline demostrando el cumplimiento del 75% de cobertura.
- **Aplicación End-to-End:** frontend funcional integrado y consumiendo los servicios del backend a través de la red interna de Docker.
- **Creación del Tag:** versión `V2.0.0`.

### 2. Actualización de Diseño de Software

- Actualización de los RF y RNF para incluir controles de roles y CRUD de Administrador.
- Modificación de los Casos de Uso Expandidos incorporando los elementos del Administrador.
- Diagrama de Secuencia con elementos de interacción en el panel de administrador.
- Diagrama de Actividades con elementos de interacción en el panel de administrador.
- Actualización de los componentes y/o paquetes para incluir los elementos de DevOps.
- Actualización del Modelo 4+1 incluyendo lo anteriormente mencionado.

### 3. Diseño de Software: Documentación SOLID - Administrador

Por cada uno de los 5 principios, el grupo deberá detallar formalmente:

- **Dónde se aplicó:** ruta exacta del archivo, clases, componentes o interfaces. Incluir capturas.
- **Cómo se aplicó:** explicación técnica del patrón o estructura utilizada.
- **Por qué se aplicó:** justificación de la mejora en mantenibilidad, acoplamiento o cohesión.

### 4. Toma y justificación de Decisiones

Se deben responder las preguntas **¿qué?**, **¿por qué?** y **¿para qué?** para:

- Herramienta CI/CD.
- Herramienta para pruebas unitarias.

### 5. Aseguramiento de Calidad

- Explicación de la estrategia de pruebas unitarias adoptada.
- Rutas de los archivos de pruebas en el repositorio.
- Justificación de los escenarios probados para alcanzar el 75% de cobertura.

### 6. Sección de DevOps y Despliegue Continuo

- **Diagrama de Arquitectura (Alto nivel/Bloques):** diagrama conceptual que ilustre el flujo desde el commit en Git, el disparo del webhook, la ejecución de pruebas y el despliegue de todos los elementos en infraestructura de AWS.
- **Diagrama de flujo:** diagrama que ilustre el flujo desde el commit en Git, el disparo del webhook, la ejecución de pruebas y el despliegue de todos los elementos en infraestructura de AWS.
- **Actualización del Diagrama de Despliegue:** modificación del diagrama físico para reflejar la topología exacta desplegada en AWS, identificando:
  - Instancias virtuales.
  - Mapeo de puertos de red.
  - Volúmenes de datos del Message Broker.
  - Bases de datos en la nube.

### 7. Sección de Despliegue con Contenedores

- Actualización del Diagrama de Despliegue UML para reflejar:
  - Mapeo físico de los contenedores Docker.
  - Asignación de puertos.
  - Volúmenes de datos.
  - Red virtualizada de Docker Compose.

---

## Herramientas permitidas

| Tipo | Categoría | Descripción |
|---|---|---|
| Opcional | Lenguajes | Go, TypeScript, Python |
| Opcional | Framework | FastAPI, Flask, Python, Express, NestJS, Gin |
| Opcional | Comunicación | RabbitMQ, Kafka |
| Opcional | Seguridad y Sesiones | JWT, Session Cookies, OAuth |
| Opcional | Base de datos | MSSQL, MySQL, PostgreSQL, MongoDB |
| Obligatorio | Control de Versiones | GitHub |
| Obligatorio | Nube | AWS |
| Opcional | CI/CD | Jenkins, GitHub Actions |
| Opcional | Testing | Jest/Mocha, PyTest, Go Test con `-coverprofile` |
| Opcional | Documentación, Diseño, Modelado | Excalidraw, Figma, Canva, LucidChart, Draw.io, StarUML, Visual Paradigm, FossFlow |

---

## Cronograma

| Tipo | Fecha Inicio | Fecha Fin |
|---|---:|---:|
| Asignación de Proyecto | 09/06/2026 | 12/06/2026 |
| Elaboración | 09/06/2026 | 12/06/2026 |
| Calificación | 12/06/2026 | 11/06/2026 |

---

## Consideraciones

- **Fecha límite de entrega:** 012 de Junio a las 9:00 AM.
- **Nombre del repositorio:** `SA_PRACTICA_GX`.
- **Colaborador:** Samashoas.
- **Medio de entrega:** UEDI.
- **Formato de entrega:** formato Markdown que incluya:
  - Tabla de integrantes.
  - Índice.
  - Introducción.
  - Desarrollo de todos los diagramas/documentación técnica.
  - Conclusiones.
- No se permite el uso de herramientas como Supabase o Prisma para la gestión de la base de datos. Sí está permitido el uso de otro ORM.
- Se deben cargar los archivos crudos de la documentación al repositorio. De lo contrario, el diagrama no será válido.
- Para esta fase se estará trabajando de forma local. No es necesario hacer despliegues en ninguna nube aún.
- No se permiten commits fuera del horario establecido.
