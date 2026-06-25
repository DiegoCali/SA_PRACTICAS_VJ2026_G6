# Infraestructura como Código - FilmStars (Terraform + Ansible + AWS)

Este directorio contiene toda la Infraestructura como Código (IaC) que aprovisiona y configura los servidores donde corre FilmStars en AWS. El objetivo es que **nadie haga clic manual en la consola de AWS**: todo el hardware se crea con Terraform y todo el software del servidor se instala con Ansible, disparado automáticamente por el pipeline de GitHub Actions.

## Terraform: qué es y cómo funciona

### Definición

Terraform es una herramienta de Infraestructura como Código (IaC) de HashiCorp. Permite describir la infraestructura en archivos de texto con sintaxis **HCL (HashiCorp Configuration Language)** y delegar en Terraform la tarea de crearla, modificarla o destruirla en el proveedor (AWS, GCP, Azure, etc.).

### Paradigma declarativo vs imperativo

| | Declarativo (Terraform) | Imperativo (scripts Bash/AWS CLI) |
|---|---|---|
| El operador describe | **qué** debe existir | **cómo** crearlo paso a paso |
| Cambios en la config | Terraform calcula el diff y aplica solo lo necesario | El script reejecutado puede crear duplicados o fallar |
| Idempotencia | Nativa: `apply` dos veces = mismo resultado | Manual: hay que proteger con `if/else` |

### Ciclo de vida

```
terraform init    # descarga providers y configura el backend remoto
terraform plan    # calcula el diff entre el estado actual y el código
terraform apply   # ejecuta el diff sobre el proveedor (AWS en este caso)
terraform destroy # elimina todos los recursos que gestiona este workspace
```

### Gestión del archivo de estado (`.tfstate`)

El **state file** es la pieza central de Terraform: registra qué recursos existen realmente en el proveedor y con qué atributos. Sin él, Terraform no puede calcular diferencias ni sabe qué borrar.

- **Local**: `.tfstate` en disco — válido solo para trabajo individual; cualquier otro runner que corra `apply` parte de cero y crea recursos duplicados.
- **Remoto (S3 + DynamoDB)**: el archivo vive en S3 (versionado, cifrado); DynamoDB provee un lock distribuido que impide que dos `apply` simultáneos corrompan el estado. En FilmStars, `infra/bootstrap/` crea este backend una sola vez; los ambientes `dev` y `prod` usan el mismo bucket con claves de estado separadas (`dev/terraform.tfstate` y `prod/terraform.tfstate`).

```
S3 bucket (filmstars-tfstate)
├── dev/terraform.tfstate    ← estado del ambiente de desarrollo
└── prod/terraform.tfstate   ← estado del ambiente de producción

DynamoDB (filmstars-tfstate-lock)
└── LockID = "filmstars-tfstate/dev/terraform.tfstate"  ← mientras corre apply en dev
```

### Módulos

Los módulos son bloques reutilizables de recursos relacionados. En FilmStars:
- `modules/vpc` — red (VPC, Subnet, Internet Gateway, Security Group).
- `modules/k3s-node` — servidor (clave SSH, AMI Ubuntu, EC2, Elastic IP).

Los environments `dev` y `prod` llaman a los mismos módulos con distintos valores de CIDR e `instance_type`.

> **Captura:** consola de AWS EC2 mostrando la instancia, la Elastic IP y el Security Group creados por Terraform.

---

## 1. Resumen / Arquitectura

**Importante: no se usa Amazon EKS.** Se usa **k3s**, una distribución ligera de Kubernetes que se instala dentro de una sola instancia EC2 normal. No hay control plane gestionado por AWS ni node groups - el "clúster" completo (control plane + pods) vive en una única VM por ambiente. Se eligió así porque:

- EKS cobra ~$73/mes solo por el control plane, sin contar los nodos. k3s en una EC2 normal solo cuesta la EC2.
- El requerimiento del curso es justamente demostrar IaC con Terraform + gestión de configuración con Ansible - EKS hubiera escondido casi todo ese trabajo dentro de un servicio gestionado.
- k3s es Kubernetes real (misma API, mismos manifests, mismo Helm) - todos los charts de `k3s-deploy/` funcionan igual que en un clúster grande.

Hay **dos ambientes totalmente independientes**, cada uno con su propia EC2, su propia VPC y su propio namespace de Kubernetes:

| Ambiente | Rama que lo dispara | Namespace K8s | Registry de imágenes |
|---|---|---|---|
| `dev` | `develop` | `filmstars-dev` | Docker Hub |
| `prod` | `release-*` | `filmstars-prod` | Harbor (privado, EC2 propia) |

Flujo de extremo a extremo en cada push a una rama relevante:

```
push (develop / release-*)
   │
   ▼
GitHub Actions: test → build (push imágenes) → deploy-{dev|prod}
   │
   ├─ Terraform apply ──────► crea/actualiza VPC + Subnet + SG + EC2 + Elastic IP
   │
   ├─ Ansible (vía SSH) ────► instala k3s (server) + Helm dentro de la EC2
   │
   └─ Helm upgrade --install ► despliega el chart de FilmStars (k3s-deploy/) en el namespace del ambiente
```

La app queda accesible en `https://<IP_PUBLICA_DE_LA_EC2>.nip.io/` (usamos [nip.io](https://nip.io) para tener un hostname con TLS sin necesitar un dominio propio registrado).

## 2. Estructura de carpetas

```
infra/
├── bootstrap/                  # Terraform que crea el backend remoto (S3 + DynamoDB). Se aplica UNA SOLA VEZ a mano.
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── README.md
│
├── terraform/
│   ├── modules/
│   │   ├── vpc/                # VPC + Subnet pública + Internet Gateway + Route Table + Security Group
│   │   └── k3s-node/           # Llave SSH + AMI Ubuntu + instancia EC2 + Elastic IP
│   │
│   └── environments/
│       ├── dev/                # Llama a los módulos con la config de dev (CIDR 10.10.0.0/16)
│       │   ├── backend.tf
│       │   ├── main.tf
│       │   ├── variables.tf
│       │   ├── outputs.tf
│       │   └── terraform.tfvars.example
│       └── prod/                # Igual que dev pero CIDR 10.20.0.0/16
│           └── (misma estructura)
│
└── ansible/
    ├── ansible.cfg
    ├── inventory/
    │   └── hosts.ini.example    # El real (hosts.ini) se genera dinámicamente en CI, nunca se commitea
    ├── playbooks/
    │   └── provision-k3s.yml    # Orquesta los 3 roles sobre el grupo de hosts [k3s]
    └── roles/
        ├── common/               # apt update/upgrade, paquetes base, desactivar swap
        ├── k3s-server/           # Instala k3s y espera que el nodo esté Ready
        └── helm/                 # Instala el binario de Helm
```

## 3. Bootstrap: el estado remoto de Terraform

Terraform necesita guardar su "estado" (qué recursos existen) en algún lado. `infra/bootstrap/` crea esa infraestructura base:

- Un **bucket S3** versionado, con cifrado SSE-AES256 y acceso público bloqueado, donde se guarda el `.tfstate`.
- Una **tabla DynamoDB** (clave `LockID`) que evita que dos `terraform apply` corran al mismo tiempo sobre el mismo state (lock).

Esto se aplica **una sola vez, a mano**, no lo dispara el pipeline:

```bash
cd infra/bootstrap
terraform init
terraform apply -var="bucket_name=<nombre-unico-del-bucket>"
```

El mismo bucket sirve para **ambos ambientes** (`dev` y `prod`) - lo que los separa es la `key` del state (`dev/terraform.tfstate` vs `prod/terraform.tfstate`), no el bucket. También se puede reusar el mismo bucket entre repositorios distintos (por ejemplo, entre un repo de pruebas y el repo principal), siempre que no se corra `terraform destroy` del bootstrap mientras algún ambiente todavía lo esté usando.

## 4. Módulos de Terraform

### `modules/vpc`
Crea la red de cada ambiente:
- VPC + Subnet pública + Internet Gateway + Route Table (asociada a la subnet).
- Un Security Group con reglas separadas (`aws_security_group_rule`) para:
  - `22` - SSH (para que Ansible pueda conectarse)
  - `6443` - API de Kubernetes (k3s)
  - `80` / `443` - HTTP/HTTPS de la app (Traefik + Let's Encrypt)
  - egress completo (`0.0.0.0/0`)

> Nota histórica: las descripciones de las reglas deben ir sin tildes/caracteres especiales - AWS rechaza el campo `description` si no es ASCII puro.

### `modules/k3s-node`
Crea el servidor en sí:
- `tls_private_key` (RSA 4096) + `aws_key_pair` - Terraform genera el par de llaves SSH, no se sube ninguna llave manualmente.
- `data "aws_ami" "ubuntu"` - busca automáticamente la AMI oficial de Ubuntu 22.04 (Canonical, owner `099720109477`).
- `aws_instance` - tipo por defecto `t3.medium`, disco `gp3` de 30GB.
- `aws_eip` - Elastic IP, para que la IP pública no cambie si la instancia se reinicia.

Outputs relevantes: `public_ip`, `private_ip`, `instance_id`, `private_key_pem` (marcado `sensitive`), `public_key_openssh`.

### `environments/dev` vs `environments/prod`
Ambos usan los mismos dos módulos; lo único que cambia es la configuración:

| | dev | prod |
|---|---|---|
| VPC CIDR | `10.10.0.0/16` | `10.20.0.0/16` |
| Subnet CIDR | `10.10.1.0/24` | `10.20.1.0/24` |
| `instance_type` default | `t3.medium` | `t3.medium` |
| State key (S3) | `dev/terraform.tfstate` | `prod/terraform.tfstate` |

> Nota histórica: en dev empezamos con `t3.small` y los pods quedaban en `Pending`/`CrashLoopBackOff` por falta de memoria. `t3.medium` es el mínimo recomendado para correr k3s + todos los pods de FilmStars (microservicios + Postgres + RabbitMQ) cómodamente.

## Ansible: qué es y cómo funciona

### Definición

Ansible es una herramienta de automatización de configuración **agentless**: describe el estado deseado de uno o varios servidores en archivos YAML (Playbooks) y los aplica conectándose por **SSH** al nodo destino. No requiere instalar ningún daemon ni agente en el servidor — solo necesita Python disponible en él.

### Modelo de conexión

```
Runner de GitHub Actions
   │
   └─ SSH (puerto 22, clave privada de GitHub Secrets)
         │
         └─ EC2 Ubuntu 22.04
               └─ Python 3 (preinstalado en la AMI)
                     └─ Módulos de Ansible ejecutan las tareas
```

El runner actúa como **control node**; la EC2 es el **managed node**. Toda la lógica corre en el managed node pero es orquestada desde el control node.

### Conceptos clave

| Concepto | Descripción | Ejemplo en FilmStars |
|---|---|---|
| **Inventory** | Lista de hosts destino | `inventory/hosts.ini` con la IP de la EC2 (generado dinámicamente en CI) |
| **Playbook** | Archivo YAML que orquesta plays | `playbooks/provision-k3s.yml` |
| **Play** | Mapa hosts → tasks | `hosts: k3s` en `provision-k3s.yml` |
| **Task** | Unidad mínima de acción | `apt: name=curl state=present` |
| **Role** | Agrupación reutilizable de tasks, handlers y templates | `roles/common`, `roles/k3s-server`, `roles/helm` |
| **Handler** | Task que solo se ejecuta si otra la notifica (ej. reiniciar un servicio) | reinicio de k3s si cambia su config |

### Idempotencia

Cada módulo de Ansible compara el estado actual con el deseado antes de actuar:
- `apt: state=present` solo instala el paquete si no existe.
- El rol `k3s-server` usa `creates: /usr/local/bin/k3s` — si el binario ya existe, Ansible salta el paso de instalación.

Esto hace que ejecutar el mismo playbook dos veces produzca exactamente el mismo resultado sin efectos secundarios.

> **Captura:** salida del terminal del playbook `provision-k3s.yml` con los tres roles (`common`, `k3s-server`, `helm`) completados y el resumen `ok=X changed=Y unreachable=0 failed=0`.

---

## 5. Ansible: configuración del servidor

Una vez Terraform crea la EC2 y devuelve su IP pública, Ansible se conecta por SSH y la configura. Tres roles, ejecutados en orden por `playbooks/provision-k3s.yml`:

1. **`common`** - `apt update/upgrade`, instala paquetes base, desactiva el swap (recomendado para Kubernetes) y limpia la entrada de swap en `/etc/fstab`.
2. **`k3s-server`** - descarga e instala k3s usando el script oficial (`https://get.k3s.io`), de forma idempotente (`creates: /usr/local/bin/k3s`, no reinstala si ya existe). Detalles importantes:
   - Se instala con `--tls-san <IP_PUBLICA>` para que el certificado TLS del API server sea válido también para la IP pública (sin esto, `kubectl` falla con error de certificado al conectarse desde fuera de la VPC).
   - Espera (`wait_for` + reintentos) hasta que el nodo reporte `Ready` en `kubectl get nodes`.
   - Reescribe el kubeconfig generado (`/etc/rancher/k3s/k3s.yaml`) cambiando `https://127.0.0.1:6443` por `https://<IP_PUBLICA>:6443`, para que el kubeconfig sirva también fuera de la VM.
3. **`helm`** - descarga e instala el binario de Helm 3 vía el script oficial `get-helm-3`.

El inventario (`inventory/hosts.ini`) **no se commitea** - el pipeline lo genera dinámicamente en cada corrida con la IP pública recién creada por Terraform (está en `.gitignore`; solo se versiona `hosts.ini.example` como referencia).

## 6. Cómo el pipeline une todo

Los jobs `deploy-dev` y `deploy-prod` en `.github/workflows/ci-cd.yml` (idénticos en estructura, solo cambian variables/secrets) hacen, en orden:

1. **Terraform init** (con `-backend-config` para bucket/region/dynamodb_table) + **Terraform apply** → crea/actualiza la EC2.
2. **Captura outputs**: IP pública (`$GITHUB_ENV`) y la llave privada (se escribe directo a un archivo, nunca se imprime en el log).
3. **Espera SSH** disponible (reintentos cada 10s, hasta 30 intentos).
4. **Instala Ansible** (`pip install ansible-core`) en el runner de GitHub Actions.
5. **Genera el inventario** dinámicamente con la IP recién obtenida.
6. **Corre el playbook** `provision-k3s.yml` → deja k3s + Helm listos en la EC2.
7. **Trae el kubeconfig** con `scp` directo desde `/etc/rancher/k3s/k3s.yaml` (se intentó primero con el módulo `fetch` de Ansible, pero tenía problemas de resolución de rutas en este entorno de CI - `scp` directo desde el workflow es más simple y confiable).
8. **Instala cert-manager** (chart oficial de `jetstack`, con `crds.enabled=true`). Es necesario porque el chart de FilmStars crea un recurso `ClusterIssuer` (un Custom Resource de cert-manager) - si cert-manager no está instalado antes, Kubernetes no reconoce ese `kind` y todo el `helm upgrade` de la app falla.
9. **`helm dependency build`** sobre `k3s-deploy/` (resuelve las subcharts).
10. **`helm upgrade --install`** con `--values values-{dev|prod}.yaml` y todas las credenciales (DB, RabbitMQ, JWT, registry) inyectadas vía `--set` desde GitHub Secrets - nunca quedan hardcodeadas en los archivos de values. Incluye `--wait --timeout 900s --rollback-on-failure`.
11. **Verifica el rollout** (`kubectl rollout status`, `get pods/svc/ingress`) y, si algo falla, hace **rollback automático** con `helm rollback`.
12. **Limpia la llave SSH** del runner al final (`if: always()`).

Cada job tiene un `concurrency.group` propio (`deploy-dev` / `deploy-prod`) con `cancel-in-progress: true`, para que dos corridas del mismo ambiente nunca se pisen y dejen un release de Helm trabado.

## 7. Diferencias clave entre dev y prod

| | dev | prod |
|---|---|---|
| Rama que dispara | `develop` | `release-*` |
| Namespace K8s | `filmstars-dev` | `filmstars-prod` |
| Registry de imágenes | Docker Hub | Harbor (privado) |
| Archivo de values | `k3s-deploy/values-dev.yaml` | `k3s-deploy/values-prod.yaml` |
| Secrets de credenciales | sufijo `_DEV` | sufijo `_PROD` |
| Flag extra en `helm upgrade` | - | `--take-ownership` |

## 8. GitHub Secrets y Variables necesarios

### Se reutilizan entre dev y prod
**Secrets:**
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`

**Variables:**
- `AWS_REGION`
- `TF_STATE_BUCKET`, `TF_LOCK_TABLE` (del bootstrap)

### Solo para dev
**Secrets:** `DOCKER_USERNAME`, `DOCKER_PASSWORD`, `DB_USER_DEV`, `DB_PASSWORD_DEV`, `RABBITMQ_USER_DEV`, `RABBITMQ_PASSWORD_DEV`, `JWT_SECRET_DEV`
**Variables:** `AWS_INSTANCE_TYPE_DEV`

### Solo para prod
**Secrets:** `HARBOR_SERVER`, `HARBOR_USERNAME`, `HARBOR_PASSWORD`, `DB_USER_PROD`, `DB_PASSWORD_PROD`, `RABBITMQ_USER_PROD`, `RABBITMQ_PASSWORD_PROD`, `JWT_SECRET_PROD`
**Variables:** `AWS_INSTANCE_TYPE_PROD`

> Harbor corre en su propia EC2, separada de esta infraestructura de Terraform (ver `docs/harbor/guia-harbor.md`). Su Security Group debe permitir entrada en el puerto 443 desde `0.0.0.0/0`, porque la IP de la EC2 de k3s prod no se conoce hasta que Terraform la crea.

## 9. Levantar un ambiente nuevo desde cero

1. Aplicar el bootstrap una sola vez (si no existe ya un bucket/tabla compartido):
   ```bash
   cd infra/bootstrap
   terraform init
   terraform apply -var="bucket_name=<nombre-unico>"
   ```
2. Configurar los Secrets y Variables de GitHub listados arriba (son por-repositorio, no se comparten entre repos distintos).
3. Hacer push a `develop` (para `dev`) o crear una rama `release-x.y.z` y pushearla (para `prod`). El pipeline hace todo el resto automáticamente.
4. Acceder a `https://<IP_PUBLICA>.nip.io/` (la IP se puede ver en el log del job, paso "Verify rollout" → `kubectl get ingress`, o corriendo `terraform output -raw public_ip` localmente).

## 10. Destruir un ambiente

```bash
cd infra/terraform/environments/<dev|prod>

terraform init \
  -backend-config="bucket=<TF_STATE_BUCKET>" \
  -backend-config="region=<AWS_REGION>" \
  -backend-config="dynamodb_table=<TF_LOCK_TABLE>"

terraform destroy
```

**No borrar:**
- El bucket S3 + tabla DynamoDB del bootstrap (no cuestan nada en reposo y se reusan).
- La EC2 de Harbor (es independiente, se administra por su cuenta).

## 11. Problemas reales encontrados y resueltos

Durante la implementación y prueba de este flujo se encontraron y resolvieron estos problemas, documentados aquí porque son fáciles de repetir si se modifica la infraestructura:

| Problema | Causa | Solución |
|---|---|---|
| AWS rechaza la creación del Security Group | El campo `description` tenía tildes/caracteres no-ASCII | Quitar acentos de las descripciones que se envían a AWS |
| `Could not load 'yaml' callback plugin` en Ansible | `stdout_callback = yaml` requiere `community.general`, no instalado con `ansible-core` puro | Quitar esa línea de `ansible.cfg` |
| `x509: certificate is valid for ... not <IP>` al conectar con `kubectl` | El certificado de k3s no incluía la IP pública como SAN | Instalar k3s con `--tls-san <IP_PUBLICA>` |
| `fetch` de Ansible no encontraba el kubeconfig | Comportamiento de rutas del módulo `fetch` poco confiable en este entorno de CI | Reemplazar por `scp` directo en el step de GitHub Actions |
| `no matches for kind "ClusterIssuer"` en el `helm upgrade` de la app | cert-manager (y sus CRDs) no estaba instalado en el clúster nuevo | Agregar un step que instale el chart oficial de `jetstack/cert-manager` antes del deploy de la app |
| Pods en `Pending`/`CrashLoopBackOff` | Memoria insuficiente en `t3.small` | Subir a `t3.medium` (cambio de `instance_type` se aplica in-place, sin recrear la instancia) |
| `FreeTierRestrictionError` al cambiar el tipo de instancia | La cuenta de AWS estaba en el plan "Free Plan" (restricción a nivel de cuenta, distinta de las horas gratis del free tier clásico) | Subir la cuenta a "Paid Plan" desde el panel de Billing (no tiene costo solo por cambiar de plan) |
| `another operation (install/upgrade/rollback) is in progress` en Helm | Una corrida anterior se quedó a medias (timeout) y dejó el release bloqueado | Limpiar con `helm uninstall` manual por SSH + agregar `concurrency.group` con `cancel-in-progress: true` en el workflow para que no se repita |
| `404 page not found` aunque todos los pods estaban `Running` | La anotación de Traefik usaba el sufijo de provider incorrecto para el middleware (`@traefikio` en vez de `@kubernetescrd`) | Corregir el sufijo en `k3s-deploy/ingress/templates/ingress.yaml` |
