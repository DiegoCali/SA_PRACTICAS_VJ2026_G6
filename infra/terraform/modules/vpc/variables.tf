variable "environment" {
  description = "Nombre del entorno (dev/prod), usado para naming y tags"
  type        = string
}

variable "vpc_cidr" {
  description = "CIDR block de la VPC"
  type        = string
}

variable "public_subnet_cidr" {
  description = "CIDR block de la subnet pública"
  type        = string
}

variable "availability_zone" {
  description = "AZ donde se crea la subnet pública"
  type        = string
}

variable "allowed_ssh_cidr" {
  description = "CIDRs permitidos para SSH (22) y API server de k3s (6443). 0.0.0.0/0 por defecto porque los runners de GitHub-hosted no tienen IP fija."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "tags" {
  description = "Tags comunes a propagar a todos los recursos"
  type        = map(string)
  default     = {}
}
