# Documentación General - Plataforma Digital FilmStars

Este directorio consolida la documentación de análisis y diseño de la Plataforma Digital FilmStars. Incluye la vista general del core del sistema, las vistas arquitectónicas y el desarrollo de los casos de uso extendidos trabajados por el grupo.

## Integrantes

| Carné     | Nombre                       |
| --------- | ---------------------------- |
| 202207639 | DIEGO JOSUE GUEVARA ABAJ     |
| 202202481 | JOSUÉ NABÍ HURTARTE PINTO    |
| 202302549 | GABRIEL ANDRES MELGAR ARAGÓN |
| 202201128 | DIEGO FELIPE CALI MORALES    |
| 201513656 | KIMBERLY JULISSA ESTUPE CHEN |

## Índice

- [Documentación General - Plataforma Digital FilmStars](#documentación-general---plataforma-digital-filmstars)
  - [Integrantes](#integrantes)
  - [Índice](#índice)
  - [Introducción](#introducción)
  - [Estructura de Documentación](#estructura-de-documentación)
  - [Vistas Arquitectónicas Generales](#vistas-arquitectónicas-generales)
    - [Vista de Procesos](#vista-de-procesos)
    - [Vista de Casos de Uso](#vista-de-casos-de-uso)
    - [Vista Lógica](#vista-lógica)
    - [Vista de despliegue](#vista-de-despliegue)
    - [Vista Física](#vista-física)
    - [Vista 4+1](#vista-41)
  - [Core del Sistema](#core-del-sistema)
    - [Caso de Uso de Alto Nivel](#caso-de-uso-de-alto-nivel)
    - [Primera Descomposición del Core](#primera-descomposición-del-core)
    - [Requisitos](#requisitos)
  - [CDU01 - Autenticación y Sesión](#cdu01---autenticación-y-sesión)
    - [Diagramas CDU01](#diagramas-cdu01)
      - [CDU016 - Actualizar Perfil](#cdu016---actualizar-perfil)
    - [Desarrollo CDU01](#desarrollo-cdu01)
  - [CDU02 - Selección de Ubicación y Funciones](#cdu02---selección-de-ubicación-y-funciones)
    - [Diagramas CDU02](#diagramas-cdu02)
    - [Desarrollo CDU02](#desarrollo-cdu02)
  - [CDU03 - Visualización de Películas por Categoría](#cdu03---visualización-de-películas-por-categoría)
    - [Diagramas CDU03](#diagramas-cdu03)
    - [Desarrollo CDU03](#desarrollo-cdu03)
  - [CDU04 - Selección de Asientos](#cdu04---selección-de-asientos)
    - [Diagramas CDU04](#diagramas-cdu04)
    - [Desarrollo CDU04](#desarrollo-cdu04)
  - [CDU05 - Compra de Boletos](#cdu05---compra-de-boletos)
    - [Diagramas CDU05](#diagramas-cdu05)
    - [Desarrollo CDU05](#desarrollo-cdu05)
  - [Resumen de Diagramas](#resumen-de-diagramas)
  - [Docker Compose](#docker-compose)
    - [Requisitos previos](#requisitos-previos)
    - [Ubicacion del proyecto](#ubicacion-del-proyecto)
    - [Diagrama de despliegue con Docker Compose](#diagrama-de-despliegue-con-docker-compose)
      - [Orden de inicio (dependencias)](#orden-de-inicio-dependencias)
    - [Servicios y modulos del entorno](#servicios-y-modulos-del-entorno)
    - [Preparar variables de entorno](#preparar-variables-de-entorno)
    - [Levantar todo el entorno con Docker Compose](#levantar-todo-el-entorno-con-docker-compose)
      - [Frontend](#frontend)
    - [Detener el entorno](#detener-el-entorno)
    - [Reconstruir despues de cambios](#reconstruir-despues-de-cambios)
    - [Entorno cloud](#entorno-cloud)
    - [Problemas comunes](#problemas-comunes)
      - [Docker no esta iniciado](#docker-no-esta-iniciado)
      - [Puerto ocupado](#puerto-ocupado)
      - [Falta un archivo .env](#falta-un-archivo-env)
      - [Base de datos con datos anteriores](#base-de-datos-con-datos-anteriores)
    - [Flujo recomendado de ejecucion local](#flujo-recomendado-de-ejecucion-local)
      - [Paso 1: Abrir Docker Desktop](#paso-1-abrir-docker-desktop)
      - [Paso 2: Entrar a la raiz del proyecto](#paso-2-entrar-a-la-raiz-del-proyecto)
      - [Paso 3: Copiar los archivos `.env.example` a `.env`](#paso-3-copiar-los-archivos-envexample-a-env)
      - [Paso 4: Levantar todo el entorno con Docker Compose](#paso-4-levantar-todo-el-entorno-con-docker-compose)
      - [Paso 5: Ingresar al frontend](#paso-5-ingresar-al-frontend)
      - [Paso 6: Consumir el backend mediante el API Gateway](#paso-6-consumir-el-backend-mediante-el-api-gateway)
      - [Resumen](#resumen)
  - [Toma y Justificación de Decisiones](#toma-y-justificación-de-decisiones)
    - [1. Lenguaje de Programación: TypeScript](#1-lenguaje-de-programación-typescript)
    - [2. Framework Backend: NestJS 11](#2-framework-backend-nestjs-11)
    - [3. Framework Frontend: React 19 + Vite 7](#3-framework-frontend-react-19--vite-7)
    - [4. Sistema de Bases de Datos: PostgreSQL 15](#4-sistema-de-bases-de-datos-postgresql-15)
    - [5. Broker de Mensajería: RabbitMQ](#5-broker-de-mensajería-rabbitmq)
    - [6. Herramienta CI/CD: GitHub Actions](#6-herramienta-cicd-github-actions)
    - [7. Herramienta de Pruebas Unitarias: Jest](#7-herramienta-de-pruebas-unitarias-jest)
    - [8. Terraform como proveedor de IaC](#8-terraform-como-proveedor-de-iac)
    - [9. Ansible frente a scripts Bash tradicionales](#9-ansible-frente-a-scripts-bash-tradicionales)
    - [10. Prometheus/Grafana como stack de observabilidad](#10-prometheusgrafana-como-stack-de-observabilidad)
  - [Conclusiones](#conclusiones)

## Introducción

FilmStars es una plataforma digital orientada a la consulta de cartelera, selección de funciones, reserva de asientos y compra de boletos de cine. La documentación se organiza por módulos funcionales y vistas arquitectónicas para facilitar la trazabilidad entre requisitos, casos de uso, diagramas de interacción, modelos de datos y decisiones de despliegue.

El objetivo de este README general es servir como punto de entrada único para consultar el avance documental del proyecto. Cada carpeta conserva su propio README con el detalle completo, mientras que este documento resume el propósito de cada módulo y muestra los diagramas principales.

## Estructura de Documentación

| Carpeta | Contenido |
|---|---|
| [core](./core/README.md) | Documentación central del sistema, casos de uso de alto nivel, primera descomposición y requisitos RF/RNF. |
| [diagramas](./diagramas/README.md) | Vistas arquitectónicas generales del sistema: lógica, procesos, componentes, física y vista 4+1. |
| [autenticacion-sesion](./autenticacion-sesion/README.md) | CDU01: registro, inicio de sesión, validación JWT y actualización de perfil. |
| [ubicacion-funciones](./ubicacion-funciones/README.md) | CDU02: selección de ciudad, consulta de cines, funciones y detalle de función. |
| [peliculas-categoria](./peliculas-categoria/README.md) | CDU03: visualización paginada de películas por categoría, género y búsqueda. |
| [seleccion-asientos](./seleccion-asientos/README.md) | CDU04: ingreso de cantidad, selección y confirmación de asientos. |
| [compra-boletos](./compra-boletos/README.md) | CDU05: compra de boletos, validación de asientos, pago y cancelación. |
| [admin](./admin/README.md) | CDU06/CDU07: gestión administrativa de cines, salas, funciones y carga masiva CSV. |
| [DEVOPS](./DEVOPS.md) | Pipeline CI/CD, Docker Hub, despliegue por pull en VMs y restricciones de infraestructura inmutable. |
| [Harbor](./harbor/guia-harbor.md) | Guía segura para instalar Harbor con HTTPS sin publicar secretos reales. |
| [Docker Compose](#docker-compose) | Pasos para levantar el backend, frontend e infraestructura con Docker Compose. |

## Vistas Arquitectónicas Generales

Las vistas arquitectónicas representan la estructura global del sistema y permiten entenderlo desde diferentes perspectivas: procesos, lógica, componentes, vista física y modelo 4+1.



- Archivo editable: [Comparacion.drawio](./diagramas/Comparacion.drawio)
- Archivo exportado: [Comparacion.svg](./diagramas/Comparacion.svg)

### Vista de Procesos

La vista de procesos resume la integración de los flujos principales del sistema: ubicación y funciones, películas por categoría, selección de asientos y compra de boletos.

- Archivo editable: [vista_procesos.drawio](./diagramas/vista_procesos.drawio)
- Archivo exportado: [vista_procesos.svg](./diagramas/vista_procesos.svg)

![Vista de Procesos](./diagramas/vista_procesos.svg)

### Vista de Casos de Uso

La vista de casos de uso muestra los escenarios principales del sistema desde la perspectiva de interacción con el usuario y permite relacionar las funcionalidades centrales con los módulos documentados.

- Archivo editable: [VistaMasUno.drawio](./diagramas/VistaMasUno.drawio)
- Archivo exportado: [VistaMasUno.svg](./diagramas/VistaMasUno.svg)

![Vista de Casos de Uso](./diagramas/VistaMasUno.svg)

### Vista Lógica

La vista lógica documenta la organización conceptual del sistema y la relación entre los módulos principales que componen la plataforma.

- Archivo editable: [Vista-logica.drawio](./diagramas/Vista-logica.drawio)
- Archivo exportado: [Vista-logica.svg](./diagramas/Vista-logica.svg)

![Vista Lógica](./diagramas/Vista-logica.svg)

### Vista de despliegue

El diagrama de componentes presenta los bloques de software principales y sus relaciones dentro de la arquitectura del sistema.

- Archivo editable: [diagrama_componentes.drawio](./diagramas/diagrama_componentes.drawio)
- Archivo exportado: [diagrama_componentes.svg](./diagramas/diagrama_componentes.svg)

![Diagrama de Componentes](./diagramas/diagrama_componentes.svg)

### Vista Física

La vista física representa la distribución de los elementos físicos y de despliegue del sistema, identificando nodos, servicios e infraestructura de soporte.

- Archivo editable: [VistaFisica.drawio](./diagramas/VistaFisica.drawio)
- Archivo exportado: [VistaFisica.svg](./diagramas/VistaFisica.svg)

![Vista Física](./diagramas/VistaFisica.svg)

### Vista 4+1

La vista 4+1 integra las perspectivas principales de arquitectura para relacionar escenarios, lógica, procesos, desarrollo y despliegue. Esta vista permite conectar los casos de uso del sistema con las decisiones arquitectónicas que soportan su implementación.

- Archivo editable: [VistaCuatroMasUno.drawio](./diagramas/VistaCuatroMasUno.drawio)
- Archivo exportado: [VistaCuatroMasUno.svg](./diagramas/VistaCuatroMasUno.svg)

![Vista 4+1](./diagramas/VistaCuatroMasUno.svg)

## Core del Sistema

El core define la visión central de FilmStars y documenta los requisitos funcionales y no funcionales que soportan los módulos de negocio. Incluye diagramas de casos de uso de alto nivel y una primera descomposición del flujo principal.

### Caso de Uso de Alto Nivel

![Diagrama de Casos de Uso de Alto Nivel](./core/CDU_AltoNivel.svg)

### Primera Descomposición del Core

![Diagrama de Casos de Uso de Primera Descomposición](./core/CDU_PrimeraDescomposicion.svg)

### Requisitos

Los requisitos funcionales y no funcionales se encuentran consolidados en el README del core: [Requisitos RF/RNF del Core](./core/README.md#requisitos-funcionales-rf-y-no-funcionales-rnf).

En ese documento se detallan los requisitos asociados a selección de ciudad, consulta de cartelera, paginación del catálogo, selección de función, carga de mapa de sala, bloqueo temporal de asientos, validación de disponibilidad, procesamiento de pago simulado, emisión de boleto final, administración y despliegue inmutable.

### Capacidades Incorporadas

| Área | Descripción |
|---|---|
| Catálogo paginado | La cartelera soporta navegación por páginas con `page`, `per_page`, `categoria`, `genero` y `q`. |
| Carga masiva CSV | El módulo administrativo documenta la importación de películas desde archivos `.csv`. |
| Restricción administrativa | Las vistas y operaciones administrativas se protegen con JWT y rol `admin`. |
| Docker Hub y deploy por pull | El despliegue cloud usa imágenes publicadas en Docker Hub y compose por capas. |
| Pipeline CI/CD | El flujo automatizado ejecuta pruebas, construye imágenes y despliega en VMs. |

## CDU01 - Autenticación y Sesión

Este módulo gestiona el registro de usuarios, inicio de sesión, validación de tokens JWT, cierre de sesión y actualización de perfil. Es el punto de entrada para la autenticación de la plataforma FilmStars.

### Diagramas CDU01

![CDU01 - Diagrama de Casos de Uso](./autenticacion-sesion/autenticacion-sesion-cdu.svg)

![CDU01 - Diagrama de Actividades](./autenticacion-sesion/autenticacion-sesion-act.svg)

![CDU01 - Diagrama de Secuencia](./autenticacion-sesion/autenticacion-sesion-sec.svg)

![CDU01 - Diagrama Entidad Relación](./autenticacion-sesion/er_cdu01.svg)

#### CDU016 - Actualizar Perfil

![CDU016 - Diagrama de Casos de Uso](./autenticacion-sesion/cdu016-actualizar-perfil-cdu.svg)

![CDU016 - Diagrama de Actividades](./autenticacion-sesion/cdu016-actualizar-perfil-act.svg)

![CDU016 - Diagrama de Secuencia](./autenticacion-sesion/cdu016-actualizar-perfil-sec.svg)





### Desarrollo CDU01

| Código | Caso de uso | Descripción |
|---|---|---|
| CU-001 | Registrar usuario | Permite a un nuevo usuario crear una cuenta proporcionando nombre, correo electrónico y contraseña. La contraseña se almacena encriptada (bcrypt). |
| CU-002 | Iniciar sesión | Autentica al usuario validando sus credenciales (email y contraseña). Si es exitoso, emite un token JWT firmado. |
| CU-003 | Validar credenciales | Verifica que el par email-contraseña corresponda a un usuario registrado y activo. Incluido por CU-002. |
| CU-004 | Emitir JWT | Genera y firma un token JWT con los claims del usuario (ID, nombre, rol). Incluido por CU-002. |
| CU-005 | Cerrar sesión | Finaliza la sesión actual del usuario invalidando el token JWT activo. |
| CU-006 | Actualizar perfil | Permite al usuario autenticado modificar nombre, correo electrónico y/o contraseña. Genera un nuevo JWT con los datos actualizados. |

## CDU02 - Selección de Ubicación y Funciones

Este módulo permite que el usuario seleccione una ciudad, consulte cines disponibles, revise horarios y funciones, y visualice el detalle de una función antes de continuar hacia la selección de asientos.

### Diagramas CDU02

![CDU02 - Diagrama de Actividades](./ubicacion-funciones/diagrama_actividades_cdu01.svg)

![CDU02 - Diagrama de Secuencia](./ubicacion-funciones/diagrama_secuencia_cdu01.svg)

![CDU02 - Diagrama de Casos de Uso](./ubicacion-funciones/seleccion_ubicacion_funciones.svg)

![CDU02 - Diagrama Entidad Relación](./ubicacion-funciones/er_cdu01.svg)

### Desarrollo CDU02

| Código  | Caso de uso                        | Descripción                                                                                  |
| ------- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| CDU02.1 | Seleccionar ciudad | El usuario selecciona una ciudad para consultar cines disponibles. |
| CDU02.2 | Consultar cines por ciudad | El sistema muestra los cines activos asociados a la ciudad seleccionada. |
| CDU02.3 | Consultar funciones por cine | El sistema muestra funciones disponibles por cine, incluyendo película, horario, formato, idioma y precio. |
| CDU02.4 | Ver detalle de función | El usuario consulta el detalle de una función antes de pasar a selección de asientos. |

## CDU03 - Visualización de Películas por Categoría

Este módulo permite consultar la cartelera y clasificar las películas según el tipo de proyección: estrenos, preventas y reestrenos.

### Diagramas CDU03

![CDU03 - Diagrama de Casos de Uso](./peliculas-categoria/casos-uso-peliculas-categoria.svg)

![CDU03 - Diagrama de Actividades](./peliculas-categoria/actividad-peliculas-categoria.svg)

![CDU03 - Diagrama de Secuencia](./peliculas-categoria/secuencia-peliculas-categoria.svg)

![CDU03 - Diagrama Entidad Relación](./peliculas-categoria/er_cdu02.svg)

### Desarrollo CDU03

| Código  | Caso de uso                   | Descripción                                                                             |
| ------- | ----------------------------- | --------------------------------------------------------------------------------------- |
| CDU03   | Visualizar películas por categoría | Consulta la cartelera disponible desde el backend y la segmenta por categorías de proyección. |
| CDU03.1 | Visualizar estrenos | Filtra y muestra películas clasificadas como estrenos. |
| CDU03.2 | Visualizar preventas | Presenta películas disponibles para compra anticipada. |
| CDU03.3 | Visualizar reestrenos | Muestra películas que regresan a cartelera bajo la categoría de reestreno. |
| CDU03.4 | Paginar cartelera | Solicita al backend páginas de máximo 10 películas y muestra totales, página actual y controles de navegación. |
| CDU03.5 | Filtrar catálogo paginado | Mantiene la paginación al aplicar filtros por categoría, género o búsqueda textual. |

## CDU04 - Selección de Asientos

Este módulo permite definir la cantidad de boletos, seleccionar asientos específicos en el mapa de sala y confirmar la selección para continuar con el flujo de compra.

### Diagramas CDU04

![CDU04 - Diagrama de Casos de Uso](./seleccion-asientos/CDU04-Selecionar-asientos.svg)

![CDU04 - Diagrama Entidad Relación](./seleccion-asientos/ER-Selecionar-asiento.svg)

![CDU04 - Diagrama de Actividades](./seleccion-asientos/Actividades-seleccionar-asientos.svg)

![CDU04 - Diagrama de Secuencia](./seleccion-asientos/Secuencia-selecionar-asientos.svg)

### Desarrollo CDU04

| Código | Caso de uso | Descripción |
|---|---|---|
| CDU04.1 | Ingresar cantidad de asientos | El usuario define cuántos boletos desea comprar para la función seleccionada. |
| CDU04.2 | Seleccionar asientos deseados | El usuario elige asientos específicos dentro del mapa interactivo de la sala. |
| CDU04.3 | Confirmar selección | Confirma los asientos elegidos y envía la solicitud a la cola de validación de reserva. |

## CDU05 - Compra de Boletos

Este módulo gestiona la compra de boletos a partir de asientos previamente seleccionados. Incluye validación de disponibilidad, procesamiento de pago simulado, emisión de boletos y cancelación de compra cuando corresponde.

### Diagramas CDU05

![CDU05 - Diagrama de Actividades](./compra-boletos/compra-boletos-act.svg)

![CDU05 - Diagrama de Secuencia](./compra-boletos/compra-boletos-sec.svg)

![CDU05 - Diagrama Entidad Relación](./compra-boletos/compra-boletos-er.svg)

![CDU05 - Diagrama de Casos de Uso](./compra-boletos/compra-boletos-cdu.svg)

### Desarrollo CDU05

| Código | Caso de uso | Descripción |
|---|---|---|
| CU-001 | Realizar compra | Orquesta el proceso de compra, validando asientos, procesando pago y generando boletos. |
| CU-002 | Consultar asientos seleccionados | Verifica que los asientos seleccionados sigan disponibles antes de proceder con el cobro. |
| CU-003 | Pago con tarjeta                 | Procesa el monto total de la compra mediante una pasarela de pagos simulada.              |
| CU-004 | Cancelar compra                  | Cancela y revierte el proceso, liberando asientos y evitando la emisión de boletos.       |

## Resumen de Diagramas

| Área                 | Diagramas incluidos                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Arquitectura general | Arquitectura de alto nivel, vista de procesos, vista lógica, componentes, vista física y vista 4+1. |
| Core | Casos de uso de alto nivel y primera descomposición. |
| CDU01 | Casos de uso, actividades, secuencia y entidad-relación. |
| CDU02 | Casos de uso, actividades, secuencia y entidad-relación. |
| CDU03 | Casos de uso, actividades, secuencia y entidad-relación. |
| CDU04 | Casos de uso, entidad-relación, actividades y secuencia. |
| CDU05 | Actividades, secuencia, entidad-relación y casos de uso. |

Cada subcarpeta conserva los archivos editables `.drawio` y sus exportaciones correspondientes para facilitar futuras modificaciones por parte del equipo.

## Docker Compose

Este documento explica como levantar el entorno del proyecto FilmStars usando Docker Compose, incluyendo los servicios backend, bases de datos, RabbitMQ y el frontend.

### Requisitos previos

Antes de iniciar, verificar que la maquina tenga instalado:

- Docker Desktop.
- Docker Compose, incluido en Docker Desktop.
- Node.js y npm para ejecutar el frontend (solo si se ejecuta fuera de Docker).
- Git Bash, PowerShell o una terminal compatible.

Para validar la instalacion:

```bash
docker --version
docker compose version
node --version
npm --version
```

### Ubicacion del proyecto

Todos los comandos deben ejecutarse desde la raiz del repositorio:

```bash
SA_PRACTICAS_VJ2026_G6
```

En PowerShell:

```powershell
cd "SA_PRACTICAS_VJ2026_G6"
```

### Diagrama de despliegue con Docker Compose

```mermaid
flowchart TB
    subgraph User["Usuario"]
        Browser["Navegador<br/>:5173"]
        Curl["curl / Postman<br/>:3000"]
    end

    subgraph DC["docker-compose.local.yml"]
        direction TB

        subgraph FE["Frontend"]
            Client["client<br/>(nginx → :80)<br/>:5173 → :80"]
        end

        subgraph GW["API Gateway"]
            API["api-gateway<br/>HTTP :3000"]
        end

        subgraph MS["Microservicios gRPC"]
            UB["ubicacion-funciones-service<br/>gRPC :50051 | REST :3001"]
            PC["peliculas-categoria-service<br/>gRPC :50053 | REST :3003"]
            AUTH["auth-service<br/>gRPC :50052 | REST :3002"]
            CB["compra-boletos-service<br/>gRPC :50054"]
            SA["seleccion-asientos-service<br/>gRPC :50055"]
        end

        subgraph DB["PostgreSQL"]
            UBDB["ubicacion-funciones-db<br/>:5433"]
            PCDB["peliculas-categoria-db<br/>:5435"]
            AUTHDB["auth-db<br/>:5434"]
            CBDB["compra-boletos-db<br/>:5436"]
            SADB["seleccion-asientos-db<br/>:5437"]
        end

        RMQ["rabbitmq<br/>:5672 / :15672"]
    end

    Browser -- HTTP --> Client
    Client -- "/api → :3000" --> API
    Curl -- HTTP --> API

    API -- gRPC --> UB
    API -- gRPC --> PC
    API -- gRPC --> AUTH
    API -- gRPC --> CB
    API -- gRPC --> SA

    UB -- SQL --> UBDB
    UB -- gRPC --> PC
    PC -- SQL --> PCDB
    PC -- AMQP --> RMQ
    AUTH -- SQL --> AUTHDB
    CB -- SQL --> CBDB
    CB -- AMQP --> RMQ
    SA -- SQL --> SADB
    SA -- AMQP --> RMQ
```

#### Orden de inicio (dependencias)

```mermaid
flowchart LR
    UBDB --> UB --> API
    PCDB --> PC --> API
    RMQ --> PC
    AUTHDB --> AUTH --> API
    CBDB --> CB --> API
    RMQ --> CB
    SADB --> SA --> API
    RMQ --> SA
    API --> Client
```

### Servicios y modulos del entorno

El archivo principal para desarrollo local es `docker-compose.local.yml`.

Este archivo levanta los siguientes servicios:

| Servicio | Descripcion | Puertos locales | Depende de | Estado |
|---|---|---|---|---|
| `api-gateway` | Punto de entrada HTTP del sistema; consume los microservicios por gRPC | `3000` | servicios gRPC | Incluido en Docker Compose |
| `ubicacion-funciones-service` | Servicio gRPC de ubicaciones, cines y funciones | `3001` (REST), `50051` (gRPC) | `ubicacion-funciones-db`, `peliculas-categoria-service` | Incluido en Docker Compose |
| `peliculas-categoria-service` | Servicio gRPC de peliculas por categoria | `3003` (REST), `50053` (gRPC) | `peliculas-categoria-db`, `rabbitmq` | Incluido en Docker Compose |
| `auth-service` | Servicio gRPC de autenticacion y sesion | `3002` (REST), `50052` (gRPC) | `auth-db` | Incluido en Docker Compose |
| `compra-boletos-service` | Modulo para compra, pago, cancelacion y emision de boletos mediante gRPC | `50054` (gRPC) | `compra-boletos-db`, `rabbitmq` | Incluido en Docker Compose |
| `seleccion-asientos-service` | Modulo para seleccion, bloqueo y confirmacion de asientos mediante gRPC | `50055` (gRPC) | `seleccion-asientos-db`, `rabbitmq` | Incluido en Docker Compose |
| `ubicacion-funciones-db` | Base de datos PostgreSQL de ubicacion y funciones | `5433` | — | Incluido en Docker Compose |
| `peliculas-categoria-db` | Base de datos PostgreSQL de peliculas y categorias | `5435` | — | Incluido en Docker Compose |
| `auth-db` | Base de datos PostgreSQL de autenticacion | `5434` | — | Incluido en Docker Compose |
| `compra-boletos-db` | Base de datos PostgreSQL de compra de boletos | `5436` | — | Incluido en Docker Compose |
| `seleccion-asientos-db` | Base de datos PostgreSQL de seleccion de asientos | `5437` | — | Incluido en Docker Compose |
| `rabbitmq` | Cola de mensajes usada por los servicios | `5672`, `15672` | — | Incluido en Docker Compose |
| `client` | Frontend de la plataforma FilmStars (nginx) | `5173` | `api-gateway` | Incluido en Docker Compose |
| `core` | Documentacion central de requisitos RF/RNF y descomposicion del sistema | No aplica | — | Documentado en `docs/core` |
| `diagramas` | Vistas arquitectonicas generales del sistema | No aplica | — | Documentado en `docs/diagramas` |

La comunicacion entre `api-gateway` y los microservicios se realiza por gRPC. El unico puerto HTTP de entrada para consumir el backend desde el cliente es `3000`, correspondiente al API Gateway.

Los servicios `ubicacion-funciones-service`, `peliculas-categoria-service` y `auth-service` exponen ademas puertos REST (HTTP) para operaciones internas o depuracion. Los servicios `compra-boletos-service` y `seleccion-asientos-service` solo exponen gRPC.

### Preparar variables de entorno

Los servicios backend usan archivos `.env`. El repositorio incluye archivos `.env.example`, por lo que deben copiarse antes de levantar Docker Compose. Todos los comandos se ejecutan en Linux/Bash:

```bash
cp src/api-gateway/.env.example src/api-gateway/.env
cp src/auth/.env.example src/auth/.env
cp src/ubicacion-funciones-service/.env.example src/ubicacion-funciones-service/.env
cp src/peliculas-categoria-service/.env.example src/peliculas-categoria-service/.env
cp src/compra-boletos-service/.env.example src/compra-boletos-service/.env
```

El servicio `seleccion-asientos-service` ya incluye su archivo `.env` directamente (no requiere copia).

Los valores por defecto de los `.env.example` ya estan preparados para ejecutarse dentro de Docker Compose, usando los nombres de servicio como hosts internos.

### Levantar todo el entorno con Docker Compose

Desde la raiz del repositorio ejecutar:

```bash
docker compose -f docker-compose.local.yml up --build
```

Este comando construye las imagenes de todos los servicios (backend, frontend, bases de datos y RabbitMQ) y levanta los contenedores necesarios.

Para ejecutar el entorno en segundo plano:

```bash
docker compose -f docker-compose.local.yml up --build -d
```

Para revisar el estado de los contenedores:

```bash
docker compose -f docker-compose.local.yml ps
```

Para ver logs en tiempo real:

```bash
docker compose -f docker-compose.local.yml logs -f
```

Para ver logs de un servicio especifico:

```bash
docker compose -f docker-compose.local.yml logs -f api-gateway
```

#### Frontend

El frontend se sirve mediante nginx dentro del contenedor `client`, construido a partir de `Dockerfile.client`. El contenedor expone el puerto `5173` y redirige las peticiones `/api` hacia `api-gateway:3000`.

El frontend se comunica con el API Gateway a traves del proxy de nginx configurado en `src/client/nginx.conf`:

```text
http://localhost:5173/api  →  api-gateway:3000
```

Credenciales de RabbitMQ:

```text
usuario: guest
password: guest
```

Panel de administracion de RabbitMQ:

```text
http://localhost:15672
```

### Detener el entorno

Para detener los contenedores sin eliminar volumenes:

```bash
docker compose -f docker-compose.local.yml down
```

Para detener y eliminar volumenes de datos locales:

```bash
docker compose -f docker-compose.local.yml down -v
```

Usar `down -v` solo cuando se necesite reiniciar las bases de datos desde cero.

### Reconstruir despues de cambios

Si se modifican dependencias, Dockerfiles o configuracion de servicios, reconstruir con:

```bash
docker compose -f docker-compose.local.yml up --build
```

Si Docker mantiene cache y se requiere una reconstruccion limpia:

```bash
docker compose -f docker-compose.local.yml build --no-cache
docker compose -f docker-compose.local.yml up
```

### Entorno cloud

El despliegue cloud usa imágenes precompiladas desde Docker Hub y ejecuta `pull` en las VMs. Los archivos para ese flujo son:

| Archivo | Capa |
|---|---|
| `docker-compose.cloud.presentation.yml` | VM de presentación: frontend y API Gateway. |
| `docker-compose.cloud.business.yml` | VM de negocio: servicios backend y RabbitMQ. |
| `docker-compose.cloud.data.yml` | VM de datos: bases PostgreSQL por dominio. |

Los archivos cloud por capa son los usados para el despliegue con imágenes inmutables.

En cada VM, el pipeline ejecuta:

```bash
docker compose -f docker-compose.cloud.<capa>.yml pull
docker compose -f docker-compose.cloud.<capa>.yml up -d --remove-orphans
```

Para detener una capa:

```bash
docker compose -f docker-compose.cloud.<capa>.yml down
```

### Problemas comunes

#### Docker no esta iniciado

Si aparece un error de conexion con Docker, abrir Docker Desktop y esperar a que termine de iniciar.

#### Puerto ocupado

Si algun puerto ya esta en uso, detener el proceso que lo ocupa o cambiar el puerto expuesto en `docker-compose.local.yml`.

Puertos usados por el entorno local:

| Puerto | Servicio |
|---|---|
| `3000` | API Gateway HTTP |
| `3001` | ubicacion-funciones-service REST |
| `3002` | auth-service REST |
| `3003` | peliculas-categoria-service REST |
| `50051` | ubicacion-funciones-service gRPC |
| `50052` | auth-service gRPC |
| `50053` | peliculas-categoria-service gRPC |
| `50054` | compra-boletos-service gRPC |
| `50055` | seleccion-asientos-service gRPC |
| `5173` | Frontend (client) |
| `5433` | ubicacion-funciones-db PostgreSQL |
| `5434` | auth-db PostgreSQL |
| `5435` | peliculas-categoria-db PostgreSQL |
| `5436` | compra-boletos-db PostgreSQL |
| `5437` | seleccion-asientos-db PostgreSQL |
| `5672` | RabbitMQ AMQP |
| `15672` | RabbitMQ Management UI |

#### Falta un archivo .env

Si Docker muestra un error indicando que no encuentra un archivo `.env`, copiar nuevamente los archivos `.env.example` como se indica en la seccion de preparacion.

#### Base de datos con datos anteriores

Si se necesita reiniciar las bases de datos locales, ejecutar:

```bash
docker compose -f docker-compose.local.yml down -v
docker compose -f docker-compose.local.yml up --build
```

### Flujo recomendado de ejecucion local

A continuacion se detalla paso a paso como levantar el entorno completo por primera vez.

#### Paso 1: Abrir Docker Desktop

Asegurarse de que Docker Desktop este en ejecucion antes de continuar. Buscar "Docker Desktop" en el menu de inicio y abrirlo. Esperar a que el icono de la bandeja del sistema muestre el estado "Running" (generalmente toma unos segundos).

Si Docker Desktop no esta abierto, los comandos de Docker Compose fallaran con un error de conexion.

#### Paso 2: Entrar a la raiz del proyecto

Abrir una terminal (Git Bash, PowerShell o WSL) y moverse a la raiz del repositorio:

```bash
cd "SA_PRACTICAS_VJ2026_G6"
```

Verificar que se esta en el lugar correcto listando el contenido:

```bash
ls
```

Deberian aparecer los archivos `docker-compose.local.yml`, `docker-compose.cloud.yml`, `Dockerfile.client` y la carpeta `src/`.

#### Paso 3: Copiar los archivos `.env.example` a `.env`

Los microservicios necesitan un archivo `.env` con las variables de conexion. El repositorio incluye archivos de ejemplo listos para usar con Docker Compose.

Ejecutar:

```bash
cp src/api-gateway/.env.example             src/api-gateway/.env
cp src/auth/.env.example                    src/auth/.env
cp src/ubicacion-funciones-service/.env.example src/ubicacion-funciones-service/.env
cp src/peliculas-categoria-service/.env.example src/peliculas-categoria-service/.env
cp src/compra-boletos-service/.env.example  src/compra-boletos-service/.env
```

El servicio `seleccion-asientos-service` ya tiene su `.env` incluido directamente, no requiere copia.

Revisar que los archivos se hayan creado correctamente:

```bash
ls src/*/.env
```

Si algun `.env` ya existia, se sobrescribe sin problemas porque los valores por defecto ya funcionan dentro del entorno de Docker.

#### Paso 4: Levantar todo el entorno con Docker Compose

Estando en la raiz del proyecto, ejecutar:

```bash
docker compose -f docker-compose.local.yml up --build
```

**Que hace este comando:**
- `-f docker-compose.local.yml` — indica que archivo de compose usar (el de desarrollo local).
- `--build` — reconstruye las imagenes de los servicios antes de iniciarlos, asegurando que los cambios en el codigo se reflejen.
- Sin `-d` — la terminal queda en primer plano mostrando los logs de todos los contenedores.

**Que esperar:** Docker descargara las imagenes de PostgreSQL y RabbitMQ (solo la primera vez), compilara los microservicios Node.js, compilara el frontend con nginx y los iniciara. La primera ejecucion puede tardar varios minutos dependiendo de la conexion a internet y del rendimiento del equipo.

Para verificar que todo esta corriendo, abrir otra terminal y ejecutar:

```bash
docker compose -f docker-compose.local.yml ps
```

Todos los servicios deberian aparecer con estado "Up" o "running".

Para salir del modo de logs sin detener los contenedores, presionar `Ctrl + C`. Para ejecutar en segundo plano desde el inicio, usar:

```bash
docker compose -f docker-compose.local.yml up --build -d
```

#### Paso 5: Ingresar al frontend

Abrir un navegador web (Chrome, Edge, Firefox) e ir a:

```text
http://localhost:5173
```

Deberia cargarse la interfaz de FilmStars. Si la pagina no carga, verificar que:
- Docker Compose haya iniciado sin errores (revisar los logs de la terminal).
- El contenedor `client` este en estado "Up" (`docker compose -f docker-compose.local.yml ps`).
- El puerto `5173` no este ocupado por otro programa.

#### Paso 6: Consumir el backend mediante el API Gateway

El frontend ya se comunica con el backend automaticamente a traves del proxy de nginx hacia `api-gateway:3000`. No es necesario hacer nada adicional.

Si se desea probar el backend directamente (por ejemplo con `curl`, Postman o Insomnia), apuntar las peticiones a:

```text
http://localhost:3000
```

El API Gateway recibe las peticiones HTTP del cliente y las traduce a llamadas gRPC hacia los microservicios correspondientes.

#### Resumen

Con el cambio a Docker Compose unificado, solo se necesita **una terminal**:

| Terminal | Proposito | Comando |
|---|---|---|
| Terminal unica | Docker Compose (backend + frontend) | `docker compose -f docker-compose.local.yml up --build` |

La terminal debe mantenerse abierta mientras se trabaja en el proyecto.

## Toma y Justificación de Decisiones

Esta sección documenta las decisiones técnicas fundamentales tomadas para la implementación de FilmStars, respondiendo ¿Qué se eligió?, ¿Por qué se tomó esa decisión? y ¿Para qué sirve en el contexto de la plataforma?

---

### 1. Lenguaje de Programación: TypeScript

**¿Qué?**

TypeScript es un superset tipado de JavaScript que compila a JavaScript estándar. Se eligió como lenguaje único para todos los microservicios backend y el frontend de FilmStars.

**¿Por qué?**
- El tipado estático detecta errores de integración entre microservicios en tiempo de compilación, antes de ejecutar el código. Por ejemplo, si el contrato gRPC entre `ubicacion-funciones-service` y `peliculas-categoria-service` cambia, el compilador señala inmediatamente los puntos que deben actualizarse.
- Usar el mismo lenguaje en todos los servicios reduce la carga cognitiva del equipo: no es necesario cambiar de sintaxis ni de convenciones según el servicio en que se trabaje.
- NestJS y React tienen soporte de primera clase para TypeScript; sus decoradores, interfaces y tipos genéricos están diseñados específicamente para ese lenguaje.
- Las respuestas REST y los contratos gRPC (generados desde archivos `.proto`) se pueden tipar end-to-end, garantizando que el frontend consuma exactamente lo que el backend expone.
- Node.js 20+ soporta TypeScript directamente mediante `ts-node` en desarrollo y compilación con `tsc` para producción, sin herramientas adicionales.

**¿Para qué?**
- Detectar incompatibilidades entre servicios antes del despliegue, evitando errores en producción por cambios no coordinados en contratos de API.
- Acelerar el desarrollo mediante autocompletado e inferencia de tipos en el IDE.
- Permitir refactoring seguro cuando evoluciona la interfaz entre servicios: el compilador guía todos los puntos de cambio.

---

### 2. Framework Backend: NestJS 11

**¿Qué?**

NestJS es un framework para Node.js basado en módulos, decoradores e inyección de dependencias, con inspiración directa en la arquitectura de Angular. Se usa en todos los servicios backend: `api-gateway`, `auth-service`, `peliculas-categoria-service`, `ubicacion-funciones-service`, `seleccion-asientos-service` y `compra-boletos-service`.

**¿Por qué NestJS sobre Express o Fastify puros?**
- Su arquitectura modular obliga a separar controladores, servicios y repositorios desde el inicio, lo que es esencial en un sistema con seis microservicios independientes.
- El paquete `@nestjs/microservices` permite declarar el transporte de comunicación (gRPC, RabbitMQ, TCP) directamente en la configuración del módulo, sin modificar la lógica de negocio. Esto significa que cambiar de RabbitMQ a Kafka en el futuro solo requiere ajustar `ClientsModule.register()`.
- El decorador `@MessagePattern()` convierte cualquier método de servicio en un consumidor de mensajes con una sola línea de código, manteniendo la misma estructura y convenciones que un controlador REST.
- La inyección de dependencias facilita reemplazar implementaciones para pruebas y desacoplar módulos entre sí.
- TypeORM se integra mediante `@nestjs/typeorm` sin configuración manual de pools de conexión, y `@nestjs/jwt` + `@nestjs/passport` reducen el código de autenticación a decoradores reutilizables.

**Decisión por microservicio:**

| Servicio                      | Módulos NestJS utilizados                                                 | Razón específica de la elección                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api-gateway`                 | `@nestjs/microservices`, `ClientGrpc`, `HttpModule`                       | Enruta peticiones REST hacia los microservicios internos vía gRPC; actúa como único punto de entrada y elimina el acoplamiento directo entre el frontend y los servicios internos.                                     |
| `auth-service`                | `@nestjs/jwt`, `@nestjs/passport`, `bcrypt`                               | Los módulos de seguridad de NestJS incluyen estrategias JWT y `local` listas para usar; `bcrypt` se integra en el servicio sin dependencias externas adicionales.                                                      |
| `peliculas-categoria-service` | `TypeORM`, `amqplib` (RabbitMQ), `GrpcMethod`                             | Expone datos de cartelera tanto por REST como por gRPC simultáneamente, y puede consumir mensajes de RabbitMQ para actualizaciones asíncronas de cartelera.                                                            |
| `ubicacion-funciones-service` | `TypeORM`, `ClientGrpc`                                                   | Llama al servicio de películas vía gRPC en tiempo de consulta para enriquecer las funciones con el título y la categoría de la película, eliminando datos redundantes en su propia base de datos.                      |
| `seleccion-asientos-service`  | `TypeORM`, `@nestjs/microservices` (RabbitMQ producer), WebSockets        | Gestiona el mapa de sala interactivo; al confirmar asientos (CDU03.3), publica un mensaje a RabbitMQ sin bloquear el hilo principal — la regla de negocio RN02 exige que la confirmación no espere respuesta síncrona. |
| `compra-boletos-service`      | `TypeORM`, `@nestjs/microservices` (RabbitMQ consumer), pasarela simulada | Consume el mensaje de reserva de asientos, valida disponibilidad (CU-002), procesa el pago simulado (CU-003), genera el boleto con código QR y libera o cancela asientos según el resultado (CU-004).                  |

**¿Para qué?**
- Escalar cada servicio de forma independiente según su carga, sin que la arquitectura del framework lo impida.
- Permitir que `seleccion-asientos-service` y `compra-boletos-service` soporten miles de confirmaciones simultáneas sin bloqueos, ya que el procesamiento real se delega a la cola de mensajes.
- Mantener una separación clara de responsabilidades en todos los servicios: Controller recibe la solicitud, Service ejecuta la lógica, Repository accede a los datos.

---

### 3. Framework Frontend: React 19 + Vite 7

**¿Qué?**

React 19 es una librería de UI declarativa basada en componentes funcionales y hooks. Vite 7 es el bundler y servidor de desarrollo. Ambos se usan junto con TypeScript en el cliente `src/client`.

**¿Por qué React?**
- El modelo de componentes permite encapsular estado y presentación en unidades reutilizables como `MovieCard`, `SeatMap` y `MovieCarousel`, reduciendo la duplicación a lo largo del flujo de reserva.
- React Context combinado con `sessionStorage` permite persistir el estado de la reserva (película, función, asientos) entre navegaciones sin necesidad de un servidor de sesión, lo cual es adecuado para un flujo multi-paso como el de FilmStars.
- El ecosistema de React incluye librerías maduras que el proyecto usa directamente: `react-router-dom` para rutas, `framer-motion` para animaciones, `shadcn/ui` para componentes de interfaz y `lucide-react` para iconos.
- Es totalmente compatible con TypeScript, lo que mantiene la coherencia de tipos en todo el stack.

**¿Por qué Vite sobre Create React App o Next.js?**
- Vite ofrece HMR (Hot Module Replacement) casi instantáneo durante desarrollo, lo que acelera la iteración de UI.
- Genera un build final optimizado con tree-shaking y code splitting automático, produciendo solo el código que se usa.
- FilmStars es una SPA con autenticación del lado del cliente; no requiere SSR, lo que hace que Next.js sea innecesariamente complejo para este caso.
- La configuración de Vite es mínima comparada con webpack, reduciendo el tiempo de setup y mantenimiento del proyecto.

**¿Para qué?**
- El flujo multi-paso de reserva (película → ciudad → cine → función → asientos → pago → confirmación) se implementa de forma natural con rutas de React Router y estado compartido vía Context.
- Desplegar el frontend como archivos estáticos en un CDN o contenedor nginx es trivial con el output de `vite build`, sin depender de un servidor Node.js para servir las páginas.

---

### 4. Sistema de Bases de Datos: PostgreSQL 15

**¿Qué?**

PostgreSQL 15 es el motor de base de datos relacional elegido para los servicios que requieren persistencia: `auth-service`, `peliculas-categoria-service` y `ubicacion-funciones-service`. Los servicios `seleccion-asientos-service` y `compra-boletos-service` también usarán instancias independientes de PostgreSQL. Cada microservicio tiene su propia base de datos aislada, siguiendo el principio de propiedad de datos en arquitecturas SOA.

**¿Por qué PostgreSQL?**
- Las transacciones ACID son indispensables en el flujo de compra: si el pago falla, la reserva de asientos debe revertirse completamente sin dejar datos inconsistentes. PostgreSQL garantiza esta atomicidad de forma nativa.
- Los CHECK constraints y foreign keys se validan a nivel de motor de base de datos, añadiendo una capa de integridad que no depende de que el código de la aplicación funcione correctamente. Por ejemplo: `CHECK (categoria IN ('ESTRENO','PREVENTA','REESTRENO'))` en la tabla `pelicula`.
- Los tipos `SERIAL` y las secuencias nativas se integran directamente con el decorador `@PrimaryGeneratedColumn()` de TypeORM, sin configuración adicional.
- El driver `pg` (node-postgres) es el más maduro y probado en producción para Node.js, con soporte directo en TypeORM mediante el proveedor `postgres`.
- PostgreSQL soporta JSON/JSONB para datos semi-estructurados, lo que da flexibilidad para extender el esquema sin cambiar de motor si en el futuro se requiere.

**¿Por qué una instancia por servicio?**
- Independencia de esquemas: `auth-service` puede evolucionar su modelo de usuarios (agregar campos de perfil, modificar el esquema de tokens) sin requerir migraciones coordinadas con los demás servicios ni causar downtime en la cartelera.
- Escalabilidad diferenciada: si las consultas de cartelera crecen diez veces más que las de autenticación, se pueden asignar más recursos (conexiones, réplicas de lectura) exclusivamente a la base de datos de películas, sin afectar las demás.
- Aislamiento de fallos: una migración fallida en la base de datos de compras no deja inoperativo el servicio de autenticación ni el de cartelera.

**¿Para qué?**
- Garantizar que dos usuarios que intenten comprar el mismo asiento simultáneamente no produzcan una doble venta, gracias al aislamiento transaccional de PostgreSQL.
- Mantener una auditoría completa de todas las transacciones de compra, pagos y cancelaciones, recuperable ante cualquier fallo del sistema.
- Ejecutar consultas complejas de funciones por ciudad, cine y película en una sola query SQL eficiente, sin roundtrips adicionales al servidor.

---

### 5. Broker de Mensajería: RabbitMQ

**¿Qué?**

RabbitMQ es el message broker elegido para la comunicación asíncrona entre microservicios. Implementa el protocolo AMQP y provee colas persistentes para desacoplar productores y consumidores de mensajes.

**¿Por qué RabbitMQ sobre Kafka?**
- RabbitMQ tiene latencia más baja para mensajes individuales (sub-milisegundo), lo cual es relevante para la confirmación de asientos donde el usuario espera respuesta en menos de un segundo (RC01 de CDU03.2).
- El protocolo AMQP tiene soporte nativo en NestJS a través de `amqplib` y `@nestjs/microservices`, reduciendo el código de infraestructura necesario.
- RabbitMQ incluye una interfaz de administración visual (`rabbitmq_management`) que facilita inspeccionar colas, mensajes y conexiones durante el desarrollo y debugging.
- Kafka es la elección correcta cuando se necesita procesar millones de eventos por segundo con retención histórica; la carga proyectada de FilmStars no justifica esa complejidad operacional adicional.
- El modelo push de RabbitMQ hace que el consumidor reciba el mensaje de forma automática sin necesidad de polling activo, simplificando el código del consumidor.

**¿Para qué?**
- Desacoplar la confirmación de asientos del procesamiento de compra: el usuario recibe una respuesta inmediata de que su solicitud fue aceptada, mientras el servicio de compra procesa la validación y el pago en segundo plano sin bloquear la interfaz.
- Evitar condiciones de carrera en la selección simultánea de asientos: los mensajes de confirmación se procesan en orden FIFO, garantizando que dos usuarios no puedan reservar el mismo asiento al mismo tiempo.
- Absorber picos de tráfico durante estrenos populares: la cola actúa como buffer, permitiendo que `compra-boletos-service` procese a su ritmo sin que el gateway rechace peticiones por sobrecarga.

**Flujo asíncrono: confirmación de asientos y compra:**

| Paso | Participante                 | Acción                                                                                                                                                                                                   |
| ---- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Frontend                     | El usuario presiona "Confirmar selección" (CDU03.3).                                                                                                                                                     |
| 2    | API Gateway                  | Recibe la solicitud REST y la enruta a `seleccion-asientos-service`.                                                                                                                                     |
| 3    | `seleccion-asientos-service` | Publica un mensaje en la cola `reserva_asientos` de RabbitMQ y responde inmediatamente al usuario sin esperar resultado.                                                                                 |
| 4    | RabbitMQ                     | Encola el mensaje y lo entrega a `compra-boletos-service` en orden FIFO.                                                                                                                                 |
| 5    | `compra-boletos-service`     | Consume el mensaje, valida disponibilidad de asientos (CU-002), procesa el pago simulado (CU-003) y genera el boleto con código QR. Si el pago falla, cancela la reserva y libera los asientos (CU-004). |

La regla de negocio RN02 del CDU03.3 exige este comportamiento de forma explícita: *"La confirmación no espera respuesta síncrona; entra a cola."* NestJS implementa el productor con `ClientProxy.emit()` y el consumidor con el decorador `@MessagePattern()`, manteniendo la misma estructura de código que cualquier otro controlador del servicio.

---

### 6. Herramienta CI/CD: GitHub Actions

**¿Qué?**

GitHub Actions es la plataforma de integración y despliegue continuo integrada de forma nativa en GitHub. El pipeline de FilmStars está definido en `.github/workflows/ci-cd.yml` y automatiza tres etapas: ejecución de pruebas, construcción y publicación de imágenes Docker, y despliegue en producción sobre tres VMs separadas.

El pipeline se compone de los siguientes jobs encadenados:

| Job                   | Condición de ejecución                                | Responsabilidad                                                                                                    |
| --------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `test`                | `push` a `main`/`develop` o PR contra `main`          | Instala pnpm 10 + Node 20, ejecuta `./scripts/test-services.sh` y sube el reporte HTML como artefacto de 30 días.   |
| `build`               | `push` a `main` o `develop` (requiere `test` exitoso) | Hace login a Docker Hub y ejecuta `./scripts/build-containers.sh`; todas las imágenes se taguean con `github.sha` y `latest`. |
| `deploy-presentation` | Solo `push` a `main` (requiere `build` exitoso)       | Copia `docker-compose.cloud.presentation.yml` a VM1 por SCP y ejecuta `docker compose pull && up` por SSH.         |
| `deploy-business`     | Solo `push` a `main` (requiere `build` exitoso)       | Ídem para VM2 con `docker-compose.cloud.business.yml`.                                                             |
| `deploy-data`         | Solo `push` a `main` (requiere `build` exitoso)       | Ídem para VM3 con `docker-compose.cloud.data.yml`.                                                                 |

**¿Por qué GitHub Actions sobre Jenkins, GitLab CI u otras alternativas?**
- **Nativo en GitHub:** no requiere servidor CI externo ni credenciales adicionales para acceder al repositorio; el token `GITHUB_TOKEN` ya está disponible en cada ejecución.
- **YAML declarativo versionado:** el pipeline vive en el mismo repositorio que el código, por lo que cualquier cambio en la automatización pasa por el mismo proceso de revisión (PR + code review) que el código fuente.
- **Ecosistema de `actions/` reutilizables:** `actions/checkout@v4`, `actions/setup-node@v4`, `docker/login-action@v3`, `appleboy/ssh-action@v1` y `appleboy/scp-action@v0.1.7` están mantenidos por la comunidad y reducen el código de infraestructura necesario a cero.
- **Ejecución condicional por rama:** el gate `if: github.ref == 'refs/heads/main'` garantiza que el despliegue a producción solo ocurra desde la rama principal, evitando despliegues accidentales desde ramas de desarrollo.
- **Paralelismo gratuito:** los tres jobs de despliegue (`deploy-presentation`, `deploy-business`, `deploy-data`) corren en paralelo una vez que `build` termina, reduciendo el tiempo total del pipeline.

**¿Para qué?**
- Garantizar que ningún commit llegue a `main` con pruebas rotas: el job `test` actúa como gate obligatorio antes de construir o desplegar.
- Mantener trazabilidad completa entre el código fuente y las imágenes en producción: cada imagen lleva el `github.sha` del commit que la originó, lo que permite identificar exactamente qué versión está corriendo en cada VM.
- Automatizar el despliegue en tres VMs con responsabilidades separadas (capa de presentación, capa de negocio y capa de datos), sin intervención manual, cada vez que se fusiona un PR a `main`.
- Conservar los reportes de pruebas como artefactos descargables durante 30 días para auditoría y diagnóstico de fallos.
- Mantener infraestructura inmutable usando los compose cloud por capas, que referencian imágenes Docker Hub y ejecutan `docker compose pull` en las VMs.

---

### 7. Herramienta de Pruebas Unitarias: Jest

**¿Qué?**

Jest es el framework de pruebas unitarias usado en todos los microservicios NestJS de FilmStars. Se ejecuta con la combinación `jest ^30.0.0` + `ts-jest ^29.2.5` (transpila TypeScript sin paso de compilación previo) + `@nestjs/testing` (crea módulos NestJS aislados para pruebas). Los archivos de prueba siguen el patrón `test/unit/**/*.spec.ts` dentro de cada microservicio y el umbral mínimo de cobertura configurado es del 75 % en branches, functions, lines y statements.

**¿Por qué Jest sobre Vitest, Mocha u otras alternativas?**
- **Integración de primera clase con NestJS:** `@nestjs/testing` expone `Test.createTestingModule()`, que replica el sistema de inyección de dependencias de NestJS en el entorno de pruebas sin levantar ningún servidor ni base de datos. Esto permite probar servicios con sus dependencias reales o mockeadas con la misma API que usa el módulo en producción.
- **Mocking integrado sin librerías externas:** `jest.fn()`, `jest.spyOn()` y los timers falsos (`jest.useFakeTimers()`) están disponibles sin instalar Sinon, Nock ni ninguna otra dependencia adicional. Todos los repositorios TypeORM y clientes gRPC se mockean directamente con `jest.fn()`.
- **`ts-jest` elimina el paso de compilación:** otros frameworks requieren compilar el proyecto con `tsc` antes de correr las pruebas; `ts-jest` transpila al vuelo, lo que reduce el tiempo de setup local y en el pipeline CI.
- **Coverage integrado con umbral configurable:** Jest genera reportes en formato `text`, `lcov` y `html` sin dependencias adicionales. El umbral del 75 % está configurado en `package.json` de cada servicio y falla el job `test` del pipeline si no se alcanza, convirtiendo la cobertura en un requisito real y no solo una métrica.
- **`testMatch` aislado del código fuente:** la configuración `testMatch: ["<rootDir>/test/unit/**/*.spec.ts"]` asegura que los archivos de prueba nunca se incluyan en el build de producción generado por `tsc`.

**Estructura de pruebas por servicio:**

| Servicio           | Ubicación de pruebas                 | Ejemplos de qué se prueba                                                                            |
| ------------------ | ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `auth-service`     | `src/auth/test/unit/auth/`           | Registro con contraseña hasheada, login con JWT, actualización de perfil, validación de errores RPC. |
| `admin-service`    | `src/admin-service/test/unit/admin/` | CRUD de cines, salas y funciones; manejo de duplicados y registros inexistentes.                     |
| `api-gateway`      | `src/api-gateway/test/unit/common/`  | Guard de autenticación: rutas públicas vs. protegidas, validación de token JWT.                      |
| Resto de servicios | `<servicio>/test/unit/`              | Lógica de negocio de cada módulo con repositorios y clientes gRPC mockeados.                         |

**¿Para qué?**
- Verificar la lógica de negocio de cada servicio en aislamiento total: sin base de datos real, sin red y sin otros microservicios activos, lo que hace que las pruebas sean deterministas y rápidas.
- Actuar como gate del pipeline CI: el job `test` corre `./scripts/test-services.sh` que ejecuta Jest en cada microservicio; si alguna prueba falla o la cobertura cae por debajo del 75 %, el pipeline completo se detiene y no se construye ni despliega ninguna imagen.
- Documentar el comportamiento esperado de cada servicio mediante casos ejecutables: un `.spec.ts` describe qué debe ocurrir cuando se registra un usuario con email duplicado, cuando se intenta comprar un asiento ya ocupado o cuando el token JWT está expirado.
- Facilitar el refactoring seguro: al tener cobertura sobre la lógica de negocio, cualquier cambio interno en un servicio que rompa el contrato esperado será detectado por Jest antes de llegar al PR.

---

### 8. Terraform como proveedor de IaC

**¿Qué?**

Terraform es la herramienta de Infraestructura como Código (IaC) declarativa de HashiCorp. Se usa para provisionar toda la infraestructura AWS del pipeline de FilmStars: VPC, instancias EC2 t3.medium, Elastic IP y Security Groups. El estado remoto se almacena en S3 con bloqueo distribuido en DynamoDB para evitar conflictos entre jobs concurrentes.

**¿Por qué Terraform frente a CloudFormation o scripts manuales?**
- **Idempotencia declarativa:** `terraform apply` compara el estado deseado con el estado real en AWS; si la EC2 ya existe con la configuración correcta, no la recrea, evitando downtime en deploys consecutivos sobre el mismo entorno.
- **Backend S3 + DynamoDB:** permite que `deploy-dev` y `deploy-prod` corran en paralelo sobre estados aislados sin conflictos de lock; cada entorno (dev y prod) tiene su propio fichero de estado en S3.
- **Output dinámico hacia Ansible:** la IP pública de la EC2 se captura como output de Terraform y se pasa al inventario de Ansible automáticamente, sin hardcodear direcciones en el pipeline.
- **Portabilidad de proveedor:** CloudFormation solo funciona en AWS; si se migrara a otro cloud, Terraform requeriría cambiar solo el bloque `provider` sin reescribir la lógica de recursos.
- **Infraestructura versionada en Git:** revertir un commit de código también revierte la definición de infraestructura, lo que facilita la trazabilidad entre una versión del código y la topología AWS que la ejecuta.

**¿Para qué?**
- Garantizar entornos reproducibles: cada push a `develop` o `release-*` levanta exactamente la misma topología AWS (mismas reglas de Security Group, mismo tipo de instancia, misma región) independientemente del estado previo.
- Permitir que `deploy-dev` y `deploy-prod` operen en paralelo sobre recursos completamente aislados (dos EC2 distintas, dos Elastic IP distintas) sin que un entorno interfiera en el otro.
- Mantener el costo bajo: Terraform destruye o reutiliza recursos según el estado, evitando instancias huérfanas que incrementarían la factura de AWS.

---

### 9. Ansible frente a scripts Bash tradicionales

**¿Qué?**

Ansible es una herramienta de automatización de configuración agentless que usa YAML (Playbooks) para describir el estado deseado de los servidores. Se comunica solo vía SSH y Python en el nodo destino, sin instalar agentes adicionales. El playbook `provision-k3s.yml` instala K3s, Helm, cert-manager y kube-prometheus-stack en la EC2 recién provisionada por Terraform, y extrae el kubeconfig para que el siguiente paso del pipeline pueda ejecutar `helm upgrade`.

**¿Por qué Ansible frente a scripts Bash?**
- **Idempotencia nativa:** los módulos de Ansible (`apt`, `copy`, `helm`) verifican el estado actual antes de actuar. Un script Bash reinstalaría K3s en cada deploy; Ansible lo omite si ya está instalado con la versión correcta, reduciendo el tiempo de provisión en runs posteriores.
- **Legibilidad y mantenimiento:** un Playbook YAML es auto-documentado. Un script equivalente que instale K3s + Helm + cert-manager + kube-prometheus-stack escalaría a cientos de líneas con condicionales anidados y comprobaciones de exit code difíciles de depurar en el output de GitHub Actions.
- **Manejo de errores estructurado:** Ansible detiene la ejecución en la task exacta que falla y reporta su nombre y causa, sin necesidad de `set -e`, trampas de señal ni bloques `if [ $? -ne 0 ]` manuales.
- **Agentless:** solo requiere acceso SSH con la clave privada almacenada en GitHub Secrets (`EC2_SSH_KEY`). No se instala ningún agente en la EC2, lo que simplifica la imagen base Ubuntu 22.04 y reduce la superficie de ataque.
- **Variables por entorno:** el mismo playbook sirve para dev y prod cambiando solo un fichero de variables (`namespace`, `registry`, `réplicas`), sin duplicar la lógica ni mantener dos scripts paralelos.

**¿Para qué?**
- Garantizar que la EC2 quede en el estado correcto (K3s activo, namespaces `filmstars-dev`/`filmstars-prod` y `monitoring-dev`/`monitoring-prod` creados, Helm charts instalados) antes de que el paso siguiente ejecute `helm upgrade filmstars`.
- Ejecutar la provisión completa desde el runner `ubuntu-latest` de GitHub Actions sin ningún prerequisito en el servidor destino más allá de SSH habilitado y Python disponible.
- Permitir que el equipo agregue nuevas tasks (configurar `cert-manager`, aplicar `NetworkPolicy`, instalar exportadores adicionales) en el mismo Playbook sin crear dependencias de orden entre scripts separados.

---

### 10. Prometheus/Grafana como stack de observabilidad

**¿Qué?**

Prometheus es un sistema de monitoreo y alertas basado en series de tiempo con modelo pull: consulta periódicamente los endpoints `/metrics` de cada servicio. Grafana es la capa de visualización de dashboards. Ambos se despliegan vía el chart `kube-prometheus-stack` en los namespaces `monitoring-dev` y `monitoring-prod` de cada cluster K3s, provisionados automáticamente por Ansible en cada deploy.

**¿Por qué Prometheus + Grafana frente a Datadog, CloudWatch o ELK?**
- **Sin costo por métrica:** Datadog y New Relic cobran por host o por serie de tiempo ingestada; Prometheus corre dentro del mismo cluster sin datos que salgan a servicios externos de pago.
- **Integración nativa con K3s:** `kube-prometheus-stack` instala automáticamente Prometheus Operator, Node Exporter, kube-state-metrics y AlertManager, cubriendo métricas de nodo, pod y recursos de Kubernetes sin ninguna configuración adicional en los microservicios.
- **Modelo pull:** Prometheus consulta los endpoints `/metrics` de cada microservicio NestJS en lugar de que los servicios empujen datos hacia un collector. Esto elimina la dependencia de red saliente del servicio y facilita el debugging local sin necesidad de un agente corriendo en cada contenedor.
- **Grafana como capa separable:** permite agregar fuentes de datos adicionales (Loki para logs, Jaeger para trazas distribuidas) sin cambiar la herramienta de dashboards ni reentrenar al equipo.
- **Un solo `helm upgrade`** instala y mantiene sincronizadas las versiones de Prometheus Operator, AlertManager, Node Exporter, kube-state-metrics y Grafana. CloudFormation + CloudWatch requeriría configurar IAM roles, exportadores de instancia, políticas de retención y dashboards de forma separada.
- **Gate de deploy integrado:** el job `deploy-dev` y `deploy-prod` validan vía HTTP que Grafana responde en el puerto 3000 antes de declarar el despliegue como exitoso. Si no responde, se ejecuta `helm rollback filmstars` automáticamente.

**¿Para qué?**
- Confirmar que el despliegue fue exitoso: la verificación HTTP de Grafana es el gate final de cada job de deploy; un deploy sin observabilidad funcional se considera fallido y se revierte.
- Monitorear en tiempo real CPU y memoria de pods, latencia de solicitudes al API Gateway, estado de las colas RabbitMQ y disponibilidad de las instancias PostgreSQL sin instrumentación adicional en el código de los servicios.
- Proveer dashboards preconfigurados para ambos entornos desde el primer deploy, incluidos como ConfigMaps en el Helm chart, sin pasos manuales post-despliegue por parte del equipo.

---

## Conclusiones

La documentación consolidada permite comprender el sistema FilmStars desde una perspectiva integral, conectando los requisitos del core con los módulos funcionales desarrollados por el equipo. Esta organización facilita la revisión del alcance del proyecto y permite ubicar rápidamente los diagramas y casos de uso asociados a cada flujo.

La separación por módulos ayuda a mantener claridad sobre las responsabilidades de cada parte del sistema: ubicación y funciones, cartelera por categorías, selección de asientos y compra de boletos. Al mismo tiempo, las vistas arquitectónicas generales permiten observar cómo estos módulos se relacionan dentro de una solución más amplia.

El diagrama de arquitectura de alto nivel permite visualizar la composición general de la plataforma y la relación entre los servicios principales. A partir de esta vista se evidencia que FilmStars no depende de un único flujo lineal, sino de varios módulos que colaboran para consultar información, validar disponibilidad, bloquear asientos, procesar pagos y emitir boletos.

Se eligió un enfoque asíncrono para los procesos críticos porque la compra de boletos involucra operaciones sensibles a concurrencia, como validación de asientos, bloqueo temporal, procesamiento de pago y emisión del boleto. Si todo se ejecutara de forma estrictamente secuencial, una petición lenta podría bloquear el flujo completo y aumentar el riesgo de errores cuando varios usuarios intentan comprar asientos al mismo tiempo.

![Comparación de Arquitectura Síncrona y Asíncrona](./diagramas/Comparacion.svg)

El procesamiento asíncrono mediante colas permite desacoplar la solicitud del usuario de las validaciones internas, mejorar la tolerancia a fallos y mantener una mejor respuesta de la plataforma. Además, facilita que los consumidores procesen tareas críticas de forma ordenada, reduzcan el riesgo de doble venta y liberen recursos cuando una compra falla o expira.
