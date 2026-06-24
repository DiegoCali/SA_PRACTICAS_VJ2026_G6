# Bootstrap del backend remoto de Terraform

Este Terraform crea el bucket S3 (con versionado y cifrado) y la tabla DynamoDB que usarán **ambos** entornos (`dev` y `prod`) como backend remoto compartido (mismo bucket, distinto `key` por entorno) y para locking del state.

Se aplica **una sola vez**, de forma local/manual, con tus propias credenciales de AWS, **antes** de que exista cualquier pipeline. Su propio state se queda local (`backend "local"`) a propósito: este código crea la infraestructura del backend remoto, así que no puede depender de sí mismo.

## Uso

```bash
cd infra/bootstrap
export AWS_ACCESS_KEY_ID=...
export AWS_SECRET_ACCESS_KEY=...
terraform init
terraform apply -var="bucket_name=filmstars-tfstate-<sufijo-unico>"
```

Al terminar, copia los valores de `bucket_name` y `dynamodb_table_name` (mostrados como output) dentro de `infra/terraform/environments/dev/backend.tf` y `infra/terraform/environments/prod/backend.tf`, y regístralos también como Variables de GitHub Actions (`TF_STATE_BUCKET`, `TF_LOCK_TABLE`).

El `terraform.tfstate` que se genera aquí localmente **no se commitea** (ya cubierto por `.gitignore`). Guárdalo en un lugar seguro: si se pierde, recrear el bucket/tabla requeriría un `terraform import` manual.
