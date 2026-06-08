# Documentación General - Plataforma Digital FilmStars

Este directorio consolida la documentación de análisis y diseño de la Plataforma Digital FilmStars. Incluye la vista general del core del sistema, las vistas arquitectónicas y el desarrollo de los casos de uso extendidos trabajados por el grupo.

## Integrantes

| Carné | Nombre |
|---|---|
| 202207639 | DIEGO JOSUE GUEVARA ABAJ |
| 202202481 | JOSUÉ NABÍ HURTARTE PINTO |
| 202302549 | GABRIEL ANDRES MELGAR ARAGÓN |
| 202201128 | DIEGO FELIPE CALI MORALES |
| 201513656 | KIMBERLY JULISSA ESTUPE CHEN |

## Índice

- [Introducción](#introducción)
- [Estructura de Documentación](#estructura-de-documentación)
- [Vistas Arquitectónicas Generales](#vistas-arquitectónicas-generales)
- [Core del Sistema](#core-del-sistema)
- [CDU01 - Módulo de Autenticación y Sesión](#cdu01---módulo-de-autenticación-y-sesión)
- [CDU02 - Selección de Ubicación y Funciones](#cdu02---selección-de-ubicación-y-funciones)
- [CDU03 - Visualización de Películas por Categoría](#cdu03---visualización-de-películas-por-categoría)
- [CDU04 - Selección de Asientos](#cdu04---selección-de-asientos)
- [CDU05 - Compra de Boletos](#cdu05---compra-de-boletos)
- [Resumen de Diagramas](#resumen-de-diagramas)
- [Docker Compose](./README-DOCKER.md)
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
| [peliculas-categoria](./peliculas-categoria/README.md) | CDU03: visualización de películas por categoría: estrenos, preventas y reestrenos. |
| [seleccion-asientos](./seleccion-asientos/README.md) | CDU04: ingreso de cantidad, selección y confirmación de asientos. |
| [compra-boletos](./compra-boletos/README.md) | CDU05: compra de boletos, validación de asientos, pago y cancelación. |
| [README-DOCKER.md](./README-DOCKER.md) | Pasos para levantar el backend, frontend e infraestructura con Docker Compose. |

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
- Archivo exportado: [Vista-logica.drawio.svg](./diagramas/Vista-logica.drawio.svg)

![Vista Lógica](./diagramas/Vista-logica.drawio.svg)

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

En ese documento se detallan los requisitos asociados a selección de ciudad, consulta de cartelera, selección de función, carga de mapa de sala, bloqueo temporal de asientos, validación de disponibilidad, procesamiento de pago simulado y emisión de boleto final.

## CDU01 - Módulo de Autenticación y Sesión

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

![CDU016 - Diagrama Entidad Relación](./autenticacion-sesion/cdu016-actualizar-perfil-er.svg)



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

| Código | Caso de uso | Descripción |
|---|---|---|
| CDU02.1 | Ver cines disponibles | Permite elegir una ciudad y consultar los cines activos asociados, mostrando nombre, dirección y disponibilidad de funciones. |
| CDU02.2 | Ver horarios y funciones | Muestra funciones programadas en el cine seleccionado, agrupadas por película, sala, horario y tipo de proyección. |
| CDU02.3 | Ver detalle de función | Presenta información completa de una función: película, clasificación, duración, sala, horario y disponibilidad general de asientos. |

## CDU03 - Visualización de Películas por Categoría

Este módulo permite consultar la cartelera y clasificar las películas según el tipo de proyección: estrenos, preventas y reestrenos.

### Diagramas CDU03

![CDU03 - Diagrama de Casos de Uso](./peliculas-categoria/casos-uso-peliculas-categoria.svg)

![CDU03 - Diagrama de Actividades](./peliculas-categoria/actividad-peliculas-categoria.svg)

![CDU03 - Diagrama de Secuencia](./peliculas-categoria/secuencia-peliculas-categoria.svg)

![CDU03 - Diagrama Entidad Relación](./peliculas-categoria/er_cdu02.svg)

### Desarrollo CDU03

| Código | Caso de uso | Descripción |
|---|---|---|
| CDU03 | Visualizar películas por categoría | Consulta la cartelera disponible y la segmenta por categorías de proyección. |
| CDU03.1 | Visualizar estrenos | Filtra y muestra únicamente las películas clasificadas como estrenos. |
| CDU03.2 | Visualizar preventas | Presenta películas disponibles para compra anticipada antes de su estreno o función inicial. |
| CDU03.3 | Visualizar reestrenos | Muestra películas que regresan a cartelera bajo la categoría de reestreno. |

## CDU04 - Selección de Asientos

Este módulo permite definir la cantidad de boletos, seleccionar asientos específicos en el mapa de sala y confirmar la selección para continuar con el flujo de compra.

### Diagramas CDU04

![CDU04 - Diagrama de Casos de Uso](./seleccion-asientos/CDU03-Selecionar-asientos.png)

![CDU04 - Diagrama Entidad Relación](./seleccion-asientos/ER-Selecionar-asiento.png)

![CDU04 - Diagrama de Actividades](./seleccion-asientos/Actividades-seleccionar-asientos.jpg)

![CDU04 - Diagrama de Secuencia](./seleccion-asientos/Secuencia-selecionar-asientos.jpg)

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
| CU-003 | Pago con tarjeta | Procesa el monto total de la compra mediante una pasarela de pagos simulada. |
| CU-004 | Cancelar compra | Cancela y revierte el proceso, liberando asientos y evitando la emisión de boletos. |

## Resumen de Diagramas

| Área | Diagramas incluidos |
|---|---|
| Arquitectura general | Arquitectura de alto nivel, vista de procesos, vista lógica, componentes, vista física y vista 4+1. |
| Core | Casos de uso de alto nivel y primera descomposición. |
| CDU01 | Casos de uso, actividades, secuencia y entidad-relación. |
| CDU02 | Casos de uso, actividades, secuencia y entidad-relación. |
| CDU03 | Casos de uso, actividades, secuencia y entidad-relación. |
| CDU04 | Casos de uso, entidad-relación, actividades y secuencia. |
| CDU05 | Actividades, secuencia, entidad-relación y casos de uso. |

Cada subcarpeta conserva los archivos editables `.drawio` y sus exportaciones correspondientes para facilitar futuras modificaciones por parte del equipo.

## Conclusiones

La documentación consolidada permite comprender el sistema FilmStars desde una perspectiva integral, conectando los requisitos del core con los módulos funcionales desarrollados por el equipo. Esta organización facilita la revisión del alcance del proyecto y permite ubicar rápidamente los diagramas y casos de uso asociados a cada flujo.

La separación por módulos ayuda a mantener claridad sobre las responsabilidades de cada parte del sistema: ubicación y funciones, cartelera por categorías, selección de asientos y compra de boletos. Al mismo tiempo, las vistas arquitectónicas generales permiten observar cómo estos módulos se relacionan dentro de una solución más amplia.

El diagrama de arquitectura de alto nivel permite visualizar la composición general de la plataforma y la relación entre los servicios principales. A partir de esta vista se evidencia que FilmStars no depende de un único flujo lineal, sino de varios módulos que colaboran para consultar información, validar disponibilidad, bloquear asientos, procesar pagos y emitir boletos.

Se eligió un enfoque asíncrono para los procesos críticos porque la compra de boletos involucra operaciones sensibles a concurrencia, como validación de asientos, bloqueo temporal, procesamiento de pago y emisión del boleto. Si todo se ejecutara de forma estrictamente secuencial, una petición lenta podría bloquear el flujo completo y aumentar el riesgo de errores cuando varios usuarios intentan comprar asientos al mismo tiempo.

![Comparación de Arquitectura Síncrona y Asíncrona](./diagramas/Comparacion.svg)

El procesamiento asíncrono mediante colas permite desacoplar la solicitud del usuario de las validaciones internas, mejorar la tolerancia a fallos y mantener una mejor respuesta de la plataforma. Además, facilita que los consumidores procesen tareas críticas de forma ordenada, reduzcan el riesgo de doble venta y liberen recursos cuando una compra falla o expira.

