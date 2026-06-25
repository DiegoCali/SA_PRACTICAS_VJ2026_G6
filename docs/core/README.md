# Documentación del Core

Esta carpeta contiene la documentación principal del core de la Plataforma Digital FilmStars, incluyendo los diagramas de casos de uso y los requisitos funcionales y no funcionales asociados al flujo central del sistema.

## Estructura de la carpeta

Esta carpeta contiene los siguientes diagramas correspondientes al core, tanto en formato crudo `.drawio` como exportado `.svg`:

- **Diagrama de Casos de Uso de Negocio del Core de Alto Nivel**
  - Archivo crudo: `CDU_AltoNivel.drawio`
  - Archivo exportado: `CDU_AltoNivel.svg`
- **Diagrama de Casos de Uso de Negocio del Core y su primera derivación**
  - Archivo crudo: `CDU_PrimeraDescomposicion.drawio`
  - Archivo exportado: `CDU_PrimeraDescomposicion.svg`

## Diagramas de Casos de Uso

### Diagrama de Casos de Uso de Alto Nivel

Este diagrama presenta la visión general de los casos de uso principales del core, identificando las interacciones de alto nivel entre el cliente, el administrador y las funcionalidades centrales de la plataforma.

![Diagrama de Casos de Uso de Alto Nivel](./CDU_AltoNivel.svg)

### Diagrama de Casos de Uso de Primera Descomposición

Este diagrama detalla la primera descomposición de los casos de uso del core, mostrando con mayor granularidad los flujos relacionados con selección de ciudad, consulta de cartelera, selección de función, selección de asientos, compra de boletos.
Ademas tambien se incluyen los modulos de administración como la gestion de cines y salas; y la gestion de horarios y funciones.

![Diagrama de Casos de Uso de Primera Descomposición](./CDU_PrimeraDescomposicion.svg)

## Requisitos Funcionales (RF) y No Funcionales (RNF)

A continuación, se documentan los Requisitos Funcionales (RF) y Requisitos No Funcionales (RNF) de la Plataforma Digital FilmStars, tomando como base el alcance definido para los módulos de negocio y los casos de uso modelados en los diagramas de alto nivel y primera descomposición.

## Requisitos Funcionales (RF)

| ID | Nombre | Descripción | Prioridad |
|---|---|---|---|
| RF-01 | Selección de ciudad | El sistema debe permitir que el usuario seleccione una ciudad para consultar los cines y funciones disponibles en dicha localidad. | Alta |
| RF-02 | Consulta de cines disponibles | El sistema debe consultar y mostrar los cines disponibles asociados a la ciudad seleccionada por el usuario. | Alta |
| RF-03 | Selección de cine | El sistema debe permitir que el usuario seleccione un cine disponible dentro de la ciudad elegida. | Alta |
| RF-04 | Consulta de funciones disponibles | El sistema debe consultar y mostrar las funciones disponibles según la ciudad, cine, película, fecha y horario seleccionados. | Alta |
| RF-05 | Selección de función | El sistema debe permitir que el usuario seleccione una función específica para continuar con el proceso de selección de asientos. | Alta |
| RF-06 | Notificación por ausencia de cines | El sistema debe mostrar un mensaje al usuario cuando no existan cines disponibles para la ciudad seleccionada. | Media |
| RF-07 | Notificación por ausencia de funciones | El sistema debe mostrar un mensaje al usuario cuando no existan funciones disponibles para el cine o criterios seleccionados. | Media |
| RF-08 | Consulta de cartelera | El sistema debe permitir consultar la cartelera de películas disponible en la plataforma. | Alta |
| RF-09 | Clasificación de películas por categoría | El sistema debe clasificar las películas de la cartelera según el tipo de proyección: Estrenos, Pre-ventas y Re-Estrenos. | Alta |
| RF-10 | Visualización de estrenos | El sistema debe mostrar al usuario las películas clasificadas como Estrenos. | Media |
| RF-11 | Visualización de pre-ventas | El sistema debe mostrar al usuario las películas clasificadas como Pre-ventas. | Media |
| RF-12 | Visualización de re-estrenos | El sistema debe mostrar al usuario las películas clasificadas como Re-Estrenos. | Media |
| RF-13 | Visualización de detalle de película | El sistema debe permitir que el usuario visualice el detalle de una película seleccionada dentro de la cartelera. | Media |
| RF-14 | Notificación por ausencia de películas | El sistema debe mostrar un mensaje al usuario cuando no existan películas disponibles en la cartelera o categoría consultada. | Media |
| RF-15 | Carga del mapa de sala | El sistema debe cargar el mapa interactivo de la sala correspondiente a la función seleccionada por el usuario. | Alta |
| RF-16 | Consulta de estado de asientos | El sistema debe consultar el estado actualizado de los asientos de la sala para la función seleccionada. | Alta |
| RF-17 | Visualización de asientos disponibles | El sistema debe mostrar visualmente los asientos disponibles para que el usuario pueda seleccionarlos. | Alta |
| RF-18 | Visualización de asientos ocupados | El sistema debe mostrar visualmente los asientos ocupados para evitar que el usuario intente seleccionarlos. | Alta |
| RF-19 | Selección de asiento disponible | El sistema debe permitir que el usuario seleccione uno o más asientos marcados como disponibles. | Alta |
| RF-20 | Bloqueo temporal de asiento | El sistema debe bloquear temporalmente los asientos seleccionados mientras el usuario completa el flujo de compra. | Alta |
| RF-21 | Confirmación de selección de asientos | El sistema debe permitir que el usuario confirme la selección de asientos antes de iniciar la compra de boletos. | Alta |
| RF-22 | Rechazo de asiento ocupado | El sistema debe rechazar la selección de un asiento cuando este se encuentre ocupado o no disponible. | Alta |
| RF-23 | Liberación por expiración de bloqueo | El sistema debe liberar un asiento bloqueado temporalmente cuando expire el tiempo permitido para completar la compra. | Alta |
| RF-24 | Confirmación de asientos para compra | El sistema debe validar que exista una selección de asientos confirmada antes de iniciar la gestión de compra de boletos. | Alta |
| RF-25 | Envío de solicitud a cola de mensajería | El sistema debe enviar la solicitud de compra a una cola de mensajería para desacoplar la validación de disponibilidad y el procesamiento crítico del flujo. | Alta |
| RF-26 | Validación de disponibilidad de asientos | El sistema debe validar que los asientos seleccionados continúen disponibles antes de procesar el pago y emitir el boleto final. | Alta |
| RF-27 | Procesamiento de pago simulado | El sistema debe procesar un pago simulado como parte del flujo de compra de boletos. | Alta |
| RF-28 | Confirmación de compra | El sistema debe confirmar la compra cuando la disponibilidad de los asientos y el pago simulado hayan sido validados correctamente. | Alta |
| RF-29 | Emisión de boleto final | El sistema debe emitir el boleto final con la información de película, cine, sala, función, horario y asientos seleccionados. | Alta |
| RF-30 | Rechazo por asientos no disponibles | El sistema debe rechazar la compra cuando los asientos seleccionados ya no se encuentren disponibles durante la validación. | Alta |
| RF-31 | Rechazo por pago fallido | El sistema debe rechazar la compra cuando el pago simulado no sea aprobado. | Alta |
| RF-32 | Notificación de error de procesamiento | El sistema debe notificar al usuario cuando ocurra un error durante el procesamiento de la compra. | Alta |
| RF-33 | Liberación de asientos por compra fallida | El sistema debe liberar los asientos bloqueados temporalmente cuando la compra falle por disponibilidad, pago o procesamiento. | Alta |
| RF-34 | Registro de usuario | El sistema debe permitir que un usuario cree una cuenta proporcionando nombre, correo electrónico y contraseña. | Alta |
| RF-35 | Validación de correo único | El sistema debe validar que el correo electrónico utilizado durante el registro no se encuentre registrado previamente. | Alta |
| RF-36 | Inicio de sesión | El sistema debe permitir que un usuario registrado inicie sesión mediante correo electrónico y contraseña. | Alta |
| RF-37 | Validación de credenciales | El sistema debe validar que el correo electrónico y la contraseña correspondan a un usuario registrado antes de conceder acceso. | Alta |
| RF-38 | Emisión de token JWT | El sistema debe emitir un token JWT firmado cuando el inicio de sesión sea exitoso. | Alta |
| RF-39 | Validación de token JWT | El sistema debe validar el token JWT enviado por el usuario para permitir el acceso a rutas protegidas. | Alta |
| RF-40 | Cierre de sesión | El sistema debe permitir que el usuario cierre sesión descartando el token activo del lado del cliente y restringiendo el acceso posterior a rutas protegidas. | Media |
| RF-41 | Actualización de perfil | El sistema debe permitir que un usuario autenticado actualice su nombre, correo electrónico y/o contraseña. | Alta |
| RF-42 | Validación de contraseña actual | El sistema debe solicitar y validar la contraseña actual antes de permitir el cambio de contraseña del usuario. | Alta |
| RF-43 | Emisión de token actualizado | El sistema debe emitir un nuevo JWT cuando el perfil del usuario sea actualizado exitosamente. | Alta |
| RF-44 | Gestión de cines | El sistema debe permitir al administrador consultar, crear, actualizar y eliminar cines (nombre, dirección, ciudad y estado activo). | Alta |
| RF-45 | Eliminación en cascada de cine | El sistema debe eliminar todas las salas y funciones asociadas a un cine cuando este sea eliminado. | Alta |
| RF-46 | Gestión de salas | El sistema debe permitir al administrador consultar, crear, actualizar y eliminar salas (nombre, capacidad y cine asociado). | Alta |
| RF-47 | Eliminación en cascada de sala | El sistema debe eliminar todas las funciones programadas en una sala cuando esta sea eliminada. | Alta |
| RF-48 | Gestión de funciones | El sistema debe permitir al administrador consultar, crear, actualizar y eliminar funciones (sala, película, horario, asientos disponibles, precio, formato, idioma y estado activa). | Alta |
| RF-49 | Valores por defecto en función | El sistema debe asignar valores por defecto (precio: 55, formato: "2D", idioma: "ESP") al crear o actualizar una función cuando no se especifiquen explícitamente. | Media |
| RF-50 | Paginación de cartelera | El sistema debe consultar la cartelera mediante paginación del lado del servidor, enviando `page` y `per_page` al backend y recibiendo únicamente el segmento solicitado. | Alta |
| RF-51 | Límite de películas por página | La vista general de cartelera debe mostrar un máximo de 10 películas por página para evitar cargar el catálogo completo en el cliente. | Alta |
| RF-52 | Filtros consistentes en cartelera paginada | El sistema debe conservar la paginación al aplicar filtros por categoría, género o búsqueda textual, recalculando totales y páginas desde el backend. | Alta |
| RF-53 | Consulta de géneros de películas | El sistema debe exponer la lista de géneros activos para alimentar los filtros de la cartelera sin duplicar datos en el frontend. | Media |
| RF-54 | Carga masiva de películas desde CSV | El panel administrativo debe permitir cargar un archivo `.csv` con múltiples películas normalizadas, validarlas y persistirlas en el servicio de cartelera. | Alta |
| RF-55 | Dualidad de carga de películas | El administrador debe poder mantener la carga manual de películas y usar la carga masiva CSV como alternativa para catálogos grandes. | Alta |
| RF-56 | Descarga inmediata de boleto | Al finalizar con éxito una transacción, la interfaz debe permitir de forma inmediata la descarga del boleto generado en un formato legible como PDF o imagen. | Alta |
| RF-57 | Código único de acceso en boleto | El boleto descargable debe incluir un código QR o de barras único que contenga o encripte el identificador del boleto emitido. | Alta |
| RF-58 | Historial de compras del cliente | El sistema debe ofrecer al cliente una sección de `Historial de Compras` para consultar los boletos generados en compras anteriores. | Alta |
| RF-59 | Re-descarga de boletos históricos | Desde el historial, el cliente debe poder volver a descargar cualquiera de sus boletos emitidos previamente. | Alta |
| RF-60 | Validación administrativa de boletos | El panel de administración debe incluir una funcionalidad de validación de boletos mediante escaneo o carga de código de acceso. | Alta |
| RF-61 | Marcado irreversible de boleto usado | Cuando un boleto válido sea procesado correctamente, el sistema debe marcarlo de manera irreversible como `USADO/INVALIDO` para impedir su reutilización. | Alta |
| RF-62 | Cambio de asiento a EN USO | Al validar exitosamente un boleto, el sistema debe actualizar de inmediato el estado del asiento asociado a `EN USO` en la función correspondiente. | Alta |
| RF-63 | Rechazo de boleto inválido | El sistema debe alertar al administrador cuando el boleto escaneado ya haya sido usado o no exista. | Alta |
| RF-64 | Búsqueda avanzada de boletos | Ante una contingencia de lectura, el panel administrativo debe permitir buscar boletos por ID, rango de fechas y película. | Alta |
| RF-65 | Validación manual por contingencia | Si el registro del boleto existe en el sistema y el cliente presenta un boleto físico verídico, el administrador debe poder forzar manualmente la validación del boleto. | Alta |
| RF-66 | Escaneo de boleto por cámara | El panel de administración debe permitir activar la cámara del dispositivo para escanear el código QR de un boleto directamente desde la interfaz web y disparar la validación de forma automática. | Alta |
| RF-67 | Pipeline CI/CD por ramas | El repositorio debe ejecutar flujos automatizados diferenciados para `develop` y `release`, incluyendo pruebas, publicación de imágenes y despliegue según el entorno destino. | Alta |
| RF-68 | Despliegue develop por Docker Compose | Ante un push a la rama `develop`, el pipeline debe compilar imágenes, publicarlas en un registro privado y desplegarlas en una VM remota o local usando `docker compose pull` y `docker compose up -d`, sin `build` local en destino. | Alta |
| RF-69 | Despliegue release en K3s sobre AWS | Ante un push a la rama `release`, el pipeline debe ejecutar pruebas unitarias con cobertura mínima del 75%, publicar imágenes inmutables en un registro privado y desplegarlas automáticamente sobre un clúster K3s montado en AWS. | Alta |
| RF-70 | Exposición centralizada por Ingress | El entorno productivo debe exponer frontend y APIs mediante un recurso de Ingress que centralice la entrada de tráfico al clúster. | Alta |
| RF-71 | Configuración por ConfigMaps y Secrets | La configuración estática debe gestionarse mediante ConfigMaps y la información sensible mediante Secrets nativos de Kubernetes, evitando variables embebidas en los Deployments. | Alta |
| RF-72 | Monitoreo del clúster K3s | El sistema debe integrar Prometheus y Grafana mediante el chart `kube-prometheus-stack` en el namespace `monitoring`, recolectando métricas de pods, nodo EC2 y recursos de Kubernetes. | Alta |
| RF-73 | Endpoint de métricas de aplicación | El `api-gateway` debe exponer el endpoint `/metrics` con contadores de validaciones de boletos (`filmstars_ticket_validations_total`) e histograma de latencia (`filmstars_ticket_validation_duration_seconds`). | Alta |
| RF-74 | Dashboard personalizado de Grafana | Grafana debe incluir el dashboard `FilmStars Overview` con paneles de CPU por pod, memoria por pod, boletos validados por minuto y estado del Ingress. | Alta |
| RF-75 | Aprovisionamiento declarativo de infraestructura | La infraestructura AWS (VPC, Subnet, Security Group, EC2, Elastic IP) debe crearse y actualizarse íntegramente mediante Terraform sin intervención manual en la consola de AWS. | Alta |
| RF-76 | Configuración automatizada del servidor | La instalación de K3s y Helm en la instancia EC2 debe realizarse mediante Ansible ejecutado por el pipeline, sin pasos manuales de configuración en el servidor. | Alta |

## Requisitos No Funcionales (RNF)

| ID | Nombre | Descripción | Categoría (Rendimiento, Seguridad, etc.) | Prioridad |
|---|---|---|---|---|
| RNF-01 | Tiempo de carga de cartelera | El sistema debe cargar la cartelera de una ciudad seleccionada en un tiempo máximo de 3 segundos bajo condiciones normales de operación. | Rendimiento | Alta |
| RNF-02 | Tiempo de consulta de funciones | El sistema debe consultar y mostrar las funciones disponibles en un tiempo máximo de 3 segundos después de seleccionar ciudad y cine. | Rendimiento | Alta |
| RNF-03 | Actualización del estado de asientos | El sistema debe reflejar cambios en el estado de los asientos en un tiempo máximo de 2 segundos desde que ocurra la actualización. | Rendimiento | Alta |
| RNF-04 | Duración del bloqueo temporal | El sistema debe mantener el bloqueo temporal de asientos durante un máximo de 10 minutos antes de liberarlos automáticamente. | Confiabilidad | Alta |
| RNF-05 | Usuarios concurrentes | El sistema debe soportar al menos 100 usuarios concurrentes consultando cartelera, funciones y disponibilidad de asientos. | Escalabilidad | Alta |
| RNF-06 | Prevención de doble venta | El sistema debe garantizar que un mismo asiento no pueda ser vendido a más de un usuario para la misma función. | Confiabilidad | Alta |
| RNF-07 | Procesamiento asíncrono de compra | Los procesos críticos de validación de asientos y compra deben desacoplarse mediante una cola de mensajería y consumidores independientes. | Arquitectura | Alta |
| RNF-08 | No bloqueo del hilo principal | Las peticiones relacionadas con procesos críticos de compra no deben bloquear el hilo principal de la aplicación y deben ser atendidas mediante procesamiento asíncrono. | Rendimiento | Alta |
| RNF-09 | Tiempo máximo del flujo de compra | El flujo de compra debe completarse en un tiempo máximo de 30 segundos desde la confirmación de asientos hasta la emisión del boleto, bajo condiciones normales. | Rendimiento | Alta |
| RNF-10 | Disponibilidad del sistema | La plataforma debe mantener una disponibilidad mínima del 99% durante el horario operativo definido. | Disponibilidad | Alta |
| RNF-11 | Persistencia por dominio | Cada dominio conceptual del sistema, Usuario, Películas/Cartelera, Reservas/Asientos y Pagos, debe modelarse como servicio independiente con su propio almacenamiento o lógica de acceso a datos. | Arquitectura | Alta |
| RNF-12 | Trazabilidad de eventos | El sistema debe registrar eventos relevantes del flujo, incluyendo selección de función, bloqueo de asientos, validación de disponibilidad, pago simulado, emisión de boleto y errores de procesamiento. | Observabilidad | Media |
| RNF-13 | Claridad visual de asientos | El mapa de sala debe diferenciar visualmente los estados Disponible, Ocupado y Seleccionado/Bloqueado temporalmente mediante colores o indicadores distinguibles. | Usabilidad | Alta |
| RNF-14 | Diseño responsive | La interfaz de la plataforma debe adaptarse correctamente a escritorio, tabletas y dispositivos móviles. | Usabilidad | Media |
| RNF-15 | Manejo de errores | El sistema debe mostrar mensajes claros al usuario cuando no existan cines, funciones, películas, asientos disponibles o cuando falle el procesamiento de la compra. | Usabilidad | Media |
| RNF-16 | Seguridad de información sensible | El sistema no debe exponer información sensible del usuario, del pago simulado ni del procesamiento interno en mensajes de error o respuestas visibles para el usuario. | Seguridad | Alta |
| RNF-17 | Recuperación ante fallo de procesamiento | Si ocurre una falla durante la validación, pago o emisión del boleto, el sistema debe evitar la emisión de boletos inválidos y liberar los asientos afectados. | Confiabilidad | Alta |
| RNF-18 | Consistencia transaccional del boleto | El sistema solo debe emitir el boleto final cuando la disponibilidad de asientos y el pago simulado hayan sido confirmados correctamente. | Confiabilidad | Alta |
| RNF-19 | Encriptación de contraseñas | Las contraseñas de los usuarios deben almacenarse mediante hash seguro y nunca en texto plano. | Seguridad | Alta |
| RNF-20 | Expiración de tokens | Los tokens JWT deben tener un tiempo de expiración definido para reducir el riesgo de uso indebido de sesiones antiguas. | Seguridad | Alta |
| RNF-21 | Protección de rutas autenticadas | Las rutas protegidas deben requerir un token JWT válido antes de permitir operaciones asociadas al usuario. | Seguridad | Alta |
| RNF-22 | Validación de datos de autenticación | Los datos de registro, inicio de sesión y actualización de perfil deben validarse antes de procesarse en el backend. | Seguridad | Alta |
| RNF-23 | Manejo seguro de errores de autenticación | Los mensajes de error de autenticación no deben revelar información sensible que facilite enumeración de usuarios o exposición de credenciales. | Seguridad | Alta |
| RNF-24 | Renovación de sesión tras actualización | Cuando el usuario actualice su perfil, el sistema debe emitir un nuevo token con los claims actualizados para mantener consistencia de sesión. | Consistencia | Media |
| RNF-25 | Protección de rutas administrativas | El sistema debe requerir un token JWT válido con permisos de administrador para acceder a las operaciones CRUD del panel de administración (cines, salas y funciones). | Seguridad | Alta |
| RNF-26 | Comunicación interna por gRPC | El admin-service debe exponer sus operaciones a través de gRPC con esquemas definidos en protobuf para garantizar contratos estrictos entre servicios. | Arquitectura | Alta |
| RNF-27 | Integridad referencial en cascada | El sistema debe garantizar que al eliminar un cine se eliminen todas sus salas y funciones asociadas, y al eliminar una sala se eliminen todas sus funciones asociadas. | Confiabilidad | Alta |
| RNF-28 | Validación de datos de administración | El sistema debe validar los datos ingresados en las operaciones CRUD del panel de administración antes de persistirlos en la base de datos. | Seguridad | Alta |
| RNF-29 | Tiempo de respuesta de operaciones administrativas | Las operaciones CRUD del panel de administración deben completarse en un tiempo máximo de 2 segundos bajo condiciones normales de operación. | Rendimiento | Media |
| RNF-30 | Rendimiento de consultas paginadas | Las consultas paginadas de cartelera deben responder en menos de 3 segundos bajo condiciones normales y no deben transferir el catálogo completo al cliente. | Rendimiento | Alta |
| RNF-31 | Inmutabilidad de imágenes productivas | Los artefactos de staging y producción no deben recompilarse en el entorno destino; deben referenciar imágenes ya publicadas en el registro privado del equipo. | DevOps | Alta |
| RNF-32 | Trazabilidad de imágenes | Cada imagen publicada en el registro privado debe conservar un tag asociado al commit o release promovida para garantizar despliegues trazables y reversibles. | DevOps | Alta |
| RNF-33 | Gate de cobertura | El pipeline debe detener la construcción y el despliegue si las pruebas unitarias o el umbral de cobertura configurado fallan. | Calidad | Alta |
| RNF-34 | Seguridad de endpoints administrativos | Los endpoints administrativos del API Gateway deben exigir JWT válido y rol `admin` antes de delegar operaciones al `admin-service`. | Seguridad | Alta |
| RNF-35 | Validación de CSV | La carga masiva CSV debe validar formato, columnas obligatorias y categorías permitidas antes de persistir registros. | Seguridad | Alta |
| RNF-36 | Legibilidad del boleto digital | El archivo descargable del boleto debe ser legible en dispositivos móviles y escritorio, mostrando claramente película, función, asientos y código de acceso. | Usabilidad | Alta |
| RNF-37 | Acceso persistente al historial | El historial de compras debe mantenerse disponible para el cliente autenticado mientras los boletos sigan vigentes en el sistema. | Disponibilidad | Media |
| RNF-38 | Unicidad del código de acceso | Cada boleto emitido debe poseer un identificador de acceso único e irrepetible para evitar colisiones durante la validación. | Seguridad | Alta |
| RNF-39 | Prevención de reutilización de boleto | El sistema debe impedir que un mismo boleto autorizado sea reutilizado en un segundo intento de ingreso. | Confiabilidad | Alta |
| RNF-40 | Consistencia entre boleto y asiento en acceso | La validación exitosa de un boleto debe mantener consistencia entre el estado `USADO/INVALIDO` del boleto y el estado `EN USO` del asiento asociado. | Confiabilidad | Alta |
| RNF-41 | Tiempos de respuesta en control de accesos | La validación automática de boletos debe resolverse en un tiempo apto para operación en taquilla, idealmente menor a 2 segundos bajo condiciones normales. | Rendimiento | Alta |
| RNF-42 | Contingencia operativa en validación | El panel administrativo debe permitir continuar el proceso mediante búsqueda manual cuando falle la lectura automática, sin reiniciar la sesión ni perder contexto. | Usabilidad | Media |
| RNF-43 | Auditoría de validaciones | El sistema debe registrar eventos de validación automática, rechazos y validaciones manuales para fines de trazabilidad operativa. | Observabilidad | Alta |
| RNF-44 | Registro privado obligatorio | Las imágenes de despliegue para staging y producción deben almacenarse y consumirse desde un registro privado administrado por el equipo. | DevOps | Alta |
| RNF-45 | Inmutabilidad de imágenes de release | Las imágenes promovidas a producción deben ser inmutables y reutilizables sin recompilación en el entorno destino. | DevOps | Alta |
| RNF-46 | Orquestación productiva en K3s | El entorno de producción en nube debe ejecutarse sobre un clúster K3s desplegado en AWS. | Arquitectura | Alta |
| RNF-47 | Entrada centralizada por Ingress | El acceso público al clúster debe centralizarse mediante un Ingress Controller y recursos de Ingress con dominios o rutas lógicas estructuradas. | Arquitectura | Alta |
| RNF-48 | Configuración desacoplada del código | Los Deployments no deben contener variables sensibles o estáticas embebidas; dichas configuraciones deben resolverse mediante ConfigMaps y Secrets. | Seguridad | Alta |
| RNF-49 | Protección de secretos en Kubernetes | Credenciales de base de datos, contraseñas de broker y llaves de firma JWT deben orquestarse mediante Secrets nativos de Kubernetes. | Seguridad | Alta |
| RNF-50 | Flujo develop por pull remoto | El entorno de réplica local o staging debe desplegar exclusivamente imágenes descargadas desde el registro privado, evitando `build` local en la VM destino. | DevOps | Alta |
| RNF-51 | Gate obligatorio de cobertura en release | El flujo `release` no debe desplegar si la suite de pruebas unitarias no alcanza una cobertura mínima del 75%. | Calidad | Alta |
| RNF-52 | Disponibilidad del stack de monitoreo | Prometheus y Grafana deben mantenerse operativos en el clúster K3s y reiniciarse automáticamente ante fallos de pod, sin requerir intervención manual. | Disponibilidad | Alta |
| RNF-53 | Persistencia del estado de Grafana | Los dashboards y el estado interno de Grafana deben persistirse en un volumen para sobrevivir a redeploys del chart sin pérdida de configuración. | Confiabilidad | Alta |
| RNF-54 | Retención de métricas en Prometheus | Las métricas recolectadas por Prometheus deben retenerse durante un mínimo de 15 días en el entorno productivo para permitir análisis histórico. | Disponibilidad | Alta |
| RNF-55 | Intervalo de scrape de métricas | Prometheus debe consultar el endpoint `/metrics` del `api-gateway` con un intervalo máximo de 30 segundos para garantizar frescura en los paneles de Grafana. | Rendimiento | Alta |
| RNF-56 | Backend remoto de Terraform | El estado de Terraform debe almacenarse en un bucket S3 con versionado y bloqueo mediante DynamoDB para prevenir ejecuciones concurrentes que corrompan el estado. | Confiabilidad | Alta |
| RNF-57 | Idempotencia del aprovisionamiento | Los playbooks de Ansible deben ser idempotentes, permitiendo su re-ejecución en servidores ya configurados sin provocar efectos secundarios ni reinstalaciones innecesarias. | Confiabilidad | Alta |
| RNF-58 | Rollback automático ante fallo de despliegue | Si el despliegue de Helm supera el timeout o falla la verificación del rollout, el pipeline debe ejecutar `helm rollback` automáticamente al release anterior sin intervención manual. | Confiabilidad | Alta |

## Requisitos de Arquitectura e Infraestructura

| ID | Nombre | Descripción | Prioridad |
|---|---|---|---|
| RAI-01 | Clúster K3s en AWS | La plataforma debe contar con un entorno productivo desplegado en un clúster K3s provisionado sobre infraestructura AWS. | Alta |
| RAI-02 | Ingress Controller | El clúster debe incorporar un Ingress Controller para centralizar la entrada de tráfico y exponer frontend y APIs bajo dominios o rutas lógicas controladas. | Alta |
| RAI-03 | Uso obligatorio de Ingress | Los servicios públicos no deben exponerse directamente de forma ad hoc; deben publicarse a través de recursos de Ingress definidos por el equipo. | Alta |
| RAI-04 | ConfigMaps obligatorios | Toda configuración estática como URLs, nombres de colas, puertos y parámetros no sensibles debe gestionarse mediante ConfigMaps. | Alta |
| RAI-05 | Secrets obligatorios | Toda información sensible como credenciales de bases de datos, contraseñas del broker y llaves de firma JWT debe gestionarse mediante Secrets de Kubernetes. | Alta |
| RAI-06 | Prohibición de configuración en duro | Queda prohibido inyectar variables de entorno sensibles o estáticas directamente en los manifiestos de Deployment. | Alta |
| RAI-07 | Flujo develop con Docker Compose | Un push a `develop` debe desplegar el entorno de réplica local o staging en una VM remota o local mediante Docker Compose consumiendo imágenes del registro privado por `pull`. | Alta |
| RAI-08 | Flujo release con promoción controlada | Un push a `release` debe ejecutar pruebas, validar cobertura, publicar imágenes inmutables en Harbor o Zot y desplegar automáticamente en K3s sobre AWS. | Alta |
| RAI-09 | Registro privado del equipo | El equipo debe operar un registro privado de contenedores, como Harbor o Zot, para almacenar y distribuir imágenes de staging y producción. | Alta |
| RAI-10 | Terraform como gestor de infraestructura AWS | Toda la infraestructura de red y cómputo en AWS debe definirse en módulos de Terraform versionados, con estado remoto en S3 y lock en DynamoDB. | Alta |
| RAI-11 | Ansible para configuración de nodos K3s | La instalación de K3s, Helm y dependencias del servidor en cada EC2 debe automatizarse mediante roles de Ansible ejecutados por el pipeline, no por scripts ad hoc. | Alta |
| RAI-12 | Stack de monitoreo en namespace dedicado | Prometheus y Grafana deben instalarse en un namespace `monitoring` separado del namespace de la aplicación, usando el chart oficial `kube-prometheus-stack`. | Alta |
| RAI-13 | ServiceMonitor para auto-descubrimiento de métricas | El chart de FilmStars debe incluir un recurso `ServiceMonitor` que permita a Prometheus Operator descubrir y scrapear el endpoint `/metrics` del `api-gateway` sin configuración manual en Prometheus. | Alta |
