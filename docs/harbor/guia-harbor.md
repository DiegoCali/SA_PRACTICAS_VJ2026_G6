# Guia para levantar Harbor con HTTPS

```text
Dominio Harbor: harbor.example.com
IP del servidor: <IP_PUBLICA_EC2>
Correo: <EMAIL_ADMIN>
Password Harbor: <HARBOR_ADMIN_PASSWORD>
```

## 1. Preparar el servidor

Se usa una instancia Ubuntu en EC2. El servidor debe tener una IP publica fija y estos puertos abiertos:

```text
22   SSH
80   Validacion de certificado
443  Harbor con HTTPS
```

El subdominio de Harbor debe apuntar a la IP publica:

```text
harbor.example.com -> <IP_PUBLICA_EC2>
```

Se puede revisar con:

```bash
dig harbor.example.com +short
```

## 2. Instalar Docker y Certbot

En el servidor:

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg lsb-release certbot

curl -fsSL https://get.docker.com | sudo sh
sudo systemctl enable docker
sudo systemctl start docker
```

Verificar:

```bash
sudo docker version
sudo docker compose version
```

## 3. Crear el certificado

Antes de ejecutar Certbot, los puertos `80` y `443` deben estar libres.

```bash
sudo certbot certonly --standalone \
  -d harbor.example.com \
  --email <EMAIL_ADMIN> \
  --agree-tos \
  --no-eff-email
```

Certbot deja los certificados en:

```text
/etc/letsencrypt/live/harbor.example.com/fullchain.pem
/etc/letsencrypt/live/harbor.example.com/privkey.pem
```

## 4. Instalar Harbor

Descargar Harbor en `/opt`:

```bash
cd /opt
sudo wget https://github.com/goharbor/harbor/releases/download/v2.14.0/harbor-online-installer-v2.14.0.tgz
sudo tar xvf harbor-online-installer-v2.14.0.tgz
cd /opt/harbor
sudo cp harbor.yml.tmpl harbor.yml
```

Editar:

```bash
sudo nano /opt/harbor/harbor.yml
```

Partes importantes del archivo:

```yaml
hostname: harbor.example.com

http:
  port: 80

https:
  port: 443
  certificate: /etc/letsencrypt/live/harbor.example.com/fullchain.pem
  private_key: /etc/letsencrypt/live/harbor.example.com/privkey.pem

harbor_admin_password: <HARBOR_ADMIN_PASSWORD>

data_volume: /data
```

Luego instalar:

```bash
sudo ./prepare
sudo ./install.sh
sudo docker compose ps
```

Si todo quedo bien, Harbor abre en:

```text
https://harbor.example.com
```

## 5. Crear el proyecto del registry

Dentro de Harbor:

1. Entrar como `admin`.
2. Crear el proyecto `filmstars`.
3. Crear un usuario o robot account para GitHub Actions.
4. Guardar esa credencial solo en GitHub Secrets.

Secrets necesarios:

```text
HARBOR_SERVER=harbor.example.com
HARBOR_USERNAME=<HARBOR_USER>
HARBOR_PASSWORD=<HARBOR_PASSWORD_O_TOKEN>
```

`HARBOR_SERVER` va sin `https://`, porque el pipeline arma nombres asi:

```text
harbor.example.com/filmstars/api-gateway:v1.0.0
```

## 6. Probar que el registry funciona

Desde una maquina con Docker:

```bash
docker login harbor.example.com

docker pull nginx:stable
docker tag nginx:stable harbor.example.com/filmstars/nginx-prueba:1.0.0
docker push harbor.example.com/filmstars/nginx-prueba:1.0.0
docker pull harbor.example.com/filmstars/nginx-prueba:1.0.0
```

Si el `push` y el `pull` funcionan, Harbor ya esta listo para el pipeline.

## 7. Uso con el pipeline y K3s

En ramas `release-*`, GitHub Actions:

1. Ejecuta pruebas.
2. Construye las imagenes.
3. Publica en Harbor.
4. Despliega en K3s con Helm.

Helm usa los secrets de Harbor para crear `harbor-credentials`. Ese secret permite que Kubernetes descargue imagenes privadas.

Ejemplo:

```text
harbor.example.com/filmstars/client:v1.0.0
harbor.example.com/filmstars/api-gateway:v1.0.0
```

## 8. Dejar Harbor activo al reiniciar

Crear servicio:

```bash
sudo nano /etc/systemd/system/harbor.service
```

Contenido:

```ini
[Unit]
Description=Harbor Container Registry
After=docker.service network-online.target
Wants=network-online.target
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/harbor
ExecStart=/usr/bin/docker compose up -d
ExecStop=/usr/bin/docker compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
```

Activar:

```bash
sudo systemctl daemon-reload
sudo systemctl enable harbor
sudo systemctl start harbor
sudo systemctl status harbor
```

## 9. Renovar certificado

Como Harbor usa los puertos `80` y `443`, Certbot puede necesitar detenerlo al renovar.

Hook antes:

```bash
sudo mkdir -p /etc/letsencrypt/renewal-hooks/pre
sudo nano /etc/letsencrypt/renewal-hooks/pre/stop-harbor.sh
```

```bash
#!/bin/bash
systemctl stop harbor || true
```

Hook despues:

```bash
sudo mkdir -p /etc/letsencrypt/renewal-hooks/post
sudo nano /etc/letsencrypt/renewal-hooks/post/start-harbor.sh
```

```bash
#!/bin/bash
systemctl start harbor || true
```

Permisos y prueba:

```bash
sudo chmod +x /etc/letsencrypt/renewal-hooks/pre/stop-harbor.sh
sudo chmod +x /etc/letsencrypt/renewal-hooks/post/start-harbor.sh
sudo certbot renew --dry-run
```
