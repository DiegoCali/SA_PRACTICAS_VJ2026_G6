variable "environment" {
  description = "Nombre del entorno (dev/prod), usado para naming y tags"
  type        = string
}

variable "subnet_id" {
  description = "ID de la subnet pública donde se lanza la instancia"
  type        = string
}

variable "security_group_id" {
  description = "ID del security group a asociar a la instancia"
  type        = string
}

variable "instance_type" {
  description = "Tipo de instancia EC2 para el nodo k3s"
  type        = string
  default     = "t3.medium"
}

variable "volume_size" {
  description = "Tamaño en GB del disco raíz (gp3)"
  type        = number
  default     = 30
}

variable "tags" {
  description = "Tags comunes a propagar a todos los recursos"
  type        = map(string)
  default     = {}
}
