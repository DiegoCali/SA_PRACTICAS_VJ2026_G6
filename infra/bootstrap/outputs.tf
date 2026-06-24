output "bucket_name" {
  description = "Nombre del bucket S3 a usar en backend.tf de cada entorno"
  value       = aws_s3_bucket.tfstate.bucket
}

output "dynamodb_table_name" {
  description = "Nombre de la tabla DynamoDB a usar en backend.tf de cada entorno"
  value       = aws_dynamodb_table.tfstate_lock.name
}

output "bucket_arn" {
  value = aws_s3_bucket.tfstate.arn
}
