terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }

  # bucket y dynamodb_table se completan con los outputs de infra/bootstrap
  # (o se sobreescriben en CI vía `terraform init -backend-config=...`)
  backend "s3" {
    key     = "prod/terraform.tfstate"
    encrypt = true
  }
}
