variable "aws_region" {
  description = "Región de AWS donde se crea el backend remoto de Terraform"
  type        = string
  default     = "us-east-1"
}

variable "bucket_name" {
  description = "Nombre del bucket S3 que almacenará el state de Terraform (debe ser único globalmente)"
  type        = string
}

variable "dynamodb_table_name" {
  description = "Nombre de la tabla DynamoDB usada para el locking del state"
  type        = string
  default     = "filmstars-tfstate-lock"
}
