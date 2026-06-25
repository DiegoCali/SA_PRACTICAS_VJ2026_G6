# Observabilidad en K3s con Prometheus y Grafana

## Objetivo

Esta parte del proyecto agrega monitoreo real dentro del entorno desplegado en AWS sobre `K3s`.

La idea es tener dos cosas:

- `Prometheus`: recolecta metricas del cluster, del nodo EC2 y de la aplicacion.
- `Grafana`: muestra esas metricas en dashboards para poder revisar el estado del sistema.

En este proyecto no se crean imagenes propias de `Prometheus` ni de `Grafana`.
Ambos se instalan en Kubernetes con Helm usando el chart oficial `kube-prometheus-stack`.

## Qué es y cómo funciona

### Prometheus — modelo de series temporales y scraping

**Prometheus** es una base de datos de series temporales diseñada para monitoreo. Una **serie temporal** es una secuencia de pares `(timestamp, valor numérico)` identificados de forma única por un **nombre de métrica** y un conjunto de **etiquetas (labels)**:

```
filmstars_ticket_validations_total{resultado="ok", metodo="ValidateTicket"} 142 @1718000000
filmstars_ticket_validations_total{resultado="error", metodo="ValidateTicket"} 3 @1718000000
```

El nombre identifica qué se mide; las etiquetas permiten filtrar y agrupar al consultar.

**Modelo pull (scraping activo):** Prometheus no recibe datos — los va a buscar. Cada cierto intervalo (15 segundos por defecto), hace peticiones `HTTP GET` a los endpoints `/metrics` de cada target configurado. Los targets publican sus métricas en formato de texto plano (formato Prometheus Exposition Format) y no necesitan conocer la dirección de Prometheus.

```
Prometheus
  └─ cada 15s → HTTP GET http://api-gateway:3000/metrics
                           → respuesta texto plano con métricas
```

**PromQL** es el lenguaje de consulta de Prometheus. Permite agregar, filtrar y calcular sobre las series temporales. Ejemplos aplicados a FilmStars:

```promql
# Tasa de validaciones exitosas en los últimos 5 minutos
rate(filmstars_ticket_validations_total{resultado="ok"}[5m])

# Uso de CPU por pod
rate(container_cpu_usage_seconds_total{namespace="filmstars-prod"}[5m])

# Memoria por pod en MB
container_memory_working_set_bytes{namespace="filmstars-prod"} / 1024 / 1024
```

**Prometheus Operator + ServiceMonitor:** en Kubernetes, gestionar la lista de targets a mano es inviable (los pods cambian de IP). El Operator extiende la API de Kubernetes con el CRD `ServiceMonitor`. El chart de FilmStars crea un `ServiceMonitor` que le dice al Operator "scrapea todos los Services con label `app: api-gateway` en el namespace `filmstars-{dev|prod}`". El Operator lo traduce automáticamente a configuración de Prometheus sin editar ningún fichero YAML de scrape manualmente.

### Grafana — aprovisionamiento de métricas en tableros

**Grafana** es la capa de visualización. No recolecta datos — consulta fuentes de datos externas (Prometheus, Loki, Jaeger, etc.) y renderiza los resultados en paneles interactivos.

Conceptos clave:

| Concepto | Descripción |
|---|---|
| **Data source** | Conexión a una fuente de datos. Se configura una vez; todos los dashboards la usan. En FilmStars: Prometheus en `http://prometheus-server:9090`. |
| **Dashboard** | Colección de paneles con un tema común. Ejemplo: `FilmStars Overview`. |
| **Panel** | Visualización individual (gráfico de líneas, gauge, tabla). Cada panel ejecuta una query PromQL. |
| **Aprovisionamiento declarativo** | Dashboards y data sources se definen como ConfigMaps JSON. Grafana los carga al arrancar sin pasos manuales en la UI. En FilmStars: `k3s-deploy/templates/grafana-dashboard.yaml`. |

El flujo de datos en producción es:

```
api-gateway /metrics
      │
      ▼ (scraping cada 15s)
 Prometheus (almacena series temporales)
      │
      ▼ (query PromQL en tiempo real)
  Grafana (dibuja paneles → Dashboard "FilmStars Overview")
```

---

## Como funciona la arquitectura

El flujo completo queda asi:

1. Terraform crea la infraestructura en AWS.
2. Ansible entra por SSH a la EC2 e instala `K3s`.
3. Helm instala `Prometheus` y `Grafana` dentro del cluster.
4. Helm despliega la aplicacion FilmStars.
5. El `api-gateway` expone un endpoint `/metrics`.
6. Prometheus consulta ese endpoint periodicamente.
7. Grafana consulta a Prometheus y dibuja los paneles.

Esquema simplificado:

```text
GitHub Actions / despliegue manual
-> Terraform crea EC2 + red
-> Ansible instala K3s
-> Helm instala kube-prometheus-stack
-> Helm instala FilmStars

Prometheus -> ServiceMonitor -> Service api-gateway -> /metrics
Grafana -> Prometheus -> Dashboard FilmStars Overview
```

## Justificacion

### Por que se eligio Prometheus

Se eligio `Prometheus` porque es el estandar mas comun para monitoreo en Kubernetes y se integra de forma natural con `K3s`.

Las razones principales son:

- permite hacer `scraping` periodico por HTTP sin modificar la red publica
- entiende recursos como `ServiceMonitor` mediante Prometheus Operator
- recolecta tanto metricas de infraestructura como metricas de la aplicacion
- funciona bien en clusters pequenos, como un nodo unico en EC2 con `K3s`

En este proyecto eso es importante porque la practica pide auditar:

- el rendimiento del cluster
- el estado de los pods
- el consumo de recursos
- las metricas internas de la aplicacion de cine

### Por que se eligio Grafana

Se eligio `Grafana` porque permite visualizar de forma simple y en tiempo real las metricas que guarda Prometheus.

Las razones principales son:

- se conecta directamente a Prometheus como fuente de datos
- permite crear dashboards personalizados para la practica
- facilita demostrar visualmente el estado del sistema durante la defensa o entrega

En otras palabras, `Prometheus` recolecta y almacena, mientras `Grafana` presenta y ayuda a interpretar.

### Por que no se crean imagenes propias de Prometheus y Grafana

No se crean imagenes propias porque no forman parte del dominio funcional de FilmStars.

La aplicacion de cine si necesita imagenes propias porque contiene la logica del negocio.
En cambio, `Prometheus` y `Grafana` ya existen como componentes maduros y mantenidos oficialmente.

Por eso, la solucion correcta es:

- reutilizar los charts e imagenes oficiales
- versionarlos desde Helm
- integrarlos al cluster como parte del despliegue automatizado

Esto reduce complejidad, evita mantenimiento innecesario y sigue una practica DevOps realista.

### Por que las metricas salen del api-gateway

Se eligio el `api-gateway` como punto inicial de metricas de negocio porque es el componente por donde pasa la interaccion principal que se quiere observar desde el exterior.

En este caso, desde el `api-gateway` se puede medir:

- volumen de validaciones de boletos
- resultado de las validaciones
- tiempo de respuesta de esa operacion

Eso permite construir un dashboard que no solo muestra infraestructura, sino tambien comportamiento funcional del sistema.

### Como esta decision cumple el requerimiento

La practica pide monitorear:

- metricas del cluster K3s
- metricas de la instancia AWS
- metricas internas de la aplicacion
- un dashboard personalizado en Grafana

Esta arquitectura lo cubre asi:

- `node-exporter` cubre metricas del nodo EC2
- `kube-state-metrics` cubre estado del cluster e ingress
- `/metrics` en `api-gateway` cubre metricas internas de la aplicacion
- `Grafana` muestra todo en un dashboard unificado

Por eso la solucion no solo funciona tecnicamente, sino que tambien responde de manera directa a lo que pide el enunciado.

## Que mide cada componente

### Prometheus

Prometheus recolecta metricas desde varias fuentes:

- `api-gateway`:
  expone `/metrics` con metricas de negocio de la aplicacion.
- `node-exporter`:
  da metricas del nodo EC2, por ejemplo CPU, memoria y filesystem.
- `kube-state-metrics`:
  da metricas del estado de recursos de Kubernetes, por ejemplo pods, deployments e ingress.

### Grafana

Grafana no recolecta metricas por si sola.
Grafana se conecta a Prometheus como fuente de datos y muestra paneles en tiempo real.

## Que ya deja preparado este repo

- `src/api-gateway/src/metrics/*`
  expone el endpoint `/metrics`.
- `filmstars_ticket_validations_total`
  contador de validaciones de boletos.
- `filmstars_ticket_validation_duration_seconds`
  histograma de latencia de validacion.
- `k3s-deploy/templates/api-gateway-servicemonitor.yaml`
  le dice a Prometheus que scrapee el `api-gateway`.
- `k3s-deploy/templates/grafana-dashboard.yaml`
  dashboard base `FilmStars Overview`.
- `k3s-deploy/monitoring-values-dev.yaml`
  configuracion de monitoreo para `develop`.
- `k3s-deploy/monitoring-values-prod.yaml`
  configuracion de monitoreo para `release-*` y produccion.

## Como Prometheus descubre la aplicacion

Prometheus no entra por el navegador ni por el Ingress para leer metricas.
Lo hace internamente dentro del cluster.

El mecanismo es este:

1. El `api-gateway` tiene un `Service` de Kubernetes.
2. El chart crea un `ServiceMonitor`.
3. Prometheus Operator lee ese `ServiceMonitor`.
4. Prometheus empieza a hacer peticiones HTTP a `/metrics` sobre el `Service`.

Eso significa que la ruta de metricas no depende de acceso publico.
Solo debe existir dentro de la red del cluster.

## Flujo de despliegue

## 1. Infraestructura AWS

Terraform crea de forma declarativa:

- VPC
- subnet publica
- security group
- internet gateway
- tabla de rutas
- EC2 para K3s
- elastic IP

Ejemplo desde `infra/terraform/environments/prod`:

```bash
terraform init -backend-config="bucket=filmstars-tfstate-filmstars-g6-sa" -backend-config="region=us-east-1" -backend-config="dynamodb_table=filmstars-tfstate-lock"
terraform apply -auto-approve
```

## 2. Provision de la EC2

Ansible usa el playbook `infra/ansible/playbooks/provision-k3s.yml` para:

- instalar dependencias base
- instalar `K3s`
- instalar `Helm`
- dejar el nodo listo para recibir manifests y charts

## 3. Instalacion del stack de monitoreo

Se instala `kube-prometheus-stack` en el namespace `monitoring`.

Ese chart instala al menos:

- Prometheus
- Grafana
- Prometheus Operator
- kube-state-metrics
- node-exporter

En este proyecto, `Grafana` queda con persistencia habilitada tanto en `dev` como en `prod`.
Eso permite conservar dashboards y estado entre redeploys.
Para evitar inconsistencias entre el secret y la base interna de Grafana, el pipeline ejecuta un reset del usuario `admin` justo despues de instalar o actualizar el stack de monitoreo.

Esto se hace porque, cuando Grafana ya tiene una base persistida, cambiar solo el secret o el valor de Helm no siempre actualiza el password real del usuario `admin` dentro de la base SQLite.
Por eso el workflow no se limita a inyectar `grafana.adminPassword`: tambien sincroniza explicitamente el password dentro del contenedor y luego verifica el login real antes de continuar.

Ejemplo:

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm upgrade --install monitoring prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace \
  --values ./k3s-deploy/monitoring-values-prod.yaml \
  --set grafana.adminPassword='<CAMBIAR_PASSWORD>' \
  --set grafana.ingress.hosts[0]='grafana.<PUBLIC_IP>.nip.io' \
  --wait \
  --timeout 900s
```

## 4. Despliegue de FilmStars con monitoreo habilitado

La aplicacion se despliega normalmente con Helm, pero agregando:

```bash
--set monitoring.enabled=true
```

Eso habilita los recursos de monitoreo definidos en el chart, por ejemplo el `ServiceMonitor`.

Ejemplo:

```bash
helm dependency build ./k3s-deploy/
helm upgrade --install filmstars ./k3s-deploy/ \
  --namespace filmstars-prod \
  --create-namespace \
  --values ./k3s-deploy/values-prod.yaml \
  --set monitoring.enabled=true \
  --set global.ingress.host='<PUBLIC_IP>.nip.io'
```

## Como entrar a Grafana

> **Captura:** pantalla de login de Grafana (`grafana.<IP>.nip.io`) y vista general de dashboards disponibles tras autenticarse.

Grafana se publica por Ingress.

Hosts esperados:

- `develop`: `grafana-dev.<PUBLIC_IP>.nip.io`
- `release-*`: `grafana.<PUBLIC_IP>.nip.io`

Credenciales:

- usuario: `admin`
- password: el valor del secret de GitHub Actions correspondiente

Aunque Grafana usa ese valor como password inicial, el pipeline ademas lo sincroniza explicitamente dentro del pod para asegurar que el primer login funcione incluso cuando ya existe estado persistido.

La solucion definitiva para que funcione a la primera es esta:

1. Helm instala o actualiza Grafana.
2. El workflow ejecuta `grafana cli admin reset-admin-password` con `--homepath` y `--config` explicitos.
3. El workflow hace un login real por HTTP contra Grafana usando el password del secret.
4. Si el login falla, el pipeline falla.

Con eso se evita que GitHub Actions marque el despliegue como exitoso cuando la interfaz web todavia no acepta el password configurado.

Secrets esperados por el pipeline:

- `GRAFANA_ADMIN_PASSWORD_DEV`
- `GRAFANA_ADMIN_PASSWORD_PROD`

## Que deberias ver en Grafana

El dashboard base `FilmStars Overview` muestra:

- CPU por pod
- memoria por pod
- boletos validados por minuto
- estado del Ingress de la aplicacion

![alt text](assets/captura-grafana.jpeg)

Interpretacion de cada panel:

- `CPU por Pod`:
  ayuda a ver si algun microservicio consume demasiado CPU.
- `Memoria por Pod`:
  sirve para detectar consumo excesivo o posibles reinicios por memoria.
- `Boletos Validados por Minuto`:
  muestra actividad de negocio real a partir de la metrica del `api-gateway`.
- `Estado del Ingress`:
  confirma que Kubernetes sigue registrando el recurso de entrada de la app.

## Validaciones utiles despues del despliegue

Ver namespaces:

```bash
kubectl get ns
```

Ver pods de monitoreo:

```bash
kubectl get pods -n monitoring
```

Ver recursos de la aplicacion:

```bash
kubectl get pods -n filmstars-prod
kubectl get svc -n filmstars-prod
kubectl get ingress -n filmstars-prod
```

Verificar que existe el `ServiceMonitor`:

```bash
kubectl get servicemonitor -n filmstars-prod
```

Probar que el endpoint `/metrics` responde:

```bash
kubectl port-forward -n filmstars-prod svc/api-gateway 3000:3000
curl http://127.0.0.1:3000/metrics
```

Si todo esta bien, deberian aparecer metricas como:

- `filmstars_ticket_validations_total`
- `filmstars_ticket_validation_duration_seconds`

## Automatizacion en CI/CD

El pipeline ya fue preparado para que no haya clics manuales.

### Rama `develop`

Despliega a `AWS dev` y ejecuta:

1. Terraform
2. Ansible
3. instalacion de `cert-manager`
4. instalacion de `kube-prometheus-stack`
5. despliegue de FilmStars

### Ramas `release-*`

Despliegan a `AWS prod` y hacen el mismo proceso, pero usando los valores de produccion.

## Notas importantes

- `monitoring.enabled` queda apagado por defecto para no romper entornos donde aun no exista el CRD `ServiceMonitor`.
- Si en el futuro te piden metricas nativas de AWS CloudWatch, eso seria un complemento aparte. No reemplaza a Prometheus.
- Si la app no arranca, Prometheus y Grafana igual pueden quedar funcionando, pero no vas a ver metricas de negocio hasta que el `api-gateway` responda `/metrics`.
- Si los pods quedan en `ImagePullBackOff`, el problema no es observabilidad: el problema es acceso al registry de imagenes.
