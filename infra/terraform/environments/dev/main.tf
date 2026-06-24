provider "aws" {
  region = var.aws_region
}

locals {
  environment = "dev"
  common_tags = {
    Project     = "FilmStars"
    Environment = local.environment
    ManagedBy   = "Terraform"
  }
}

module "vpc" {
  source = "../../modules/vpc"

  environment         = local.environment
  vpc_cidr            = var.vpc_cidr
  public_subnet_cidr  = var.public_subnet_cidr
  availability_zone   = var.availability_zone
  allowed_ssh_cidr    = var.allowed_ssh_cidr
  tags                = local.common_tags
}

module "k3s_node" {
  source = "../../modules/k3s-node"

  environment       = local.environment
  subnet_id         = module.vpc.public_subnet_id
  security_group_id = module.vpc.security_group_id
  instance_type     = var.instance_type
  volume_size       = var.volume_size
  tags              = local.common_tags

  depends_on = [module.vpc]
}
