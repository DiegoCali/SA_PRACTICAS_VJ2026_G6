# ─────────────────────────────────────────────
# Nodo único de k3s (server todo-en-uno):
# llave SSH generada por Terraform, AMI Ubuntu 22.04
# más reciente, instancia EC2 y Elastic IP.
# ─────────────────────────────────────────────

resource "tls_private_key" "ssh" {
  algorithm = "RSA"
  rsa_bits  = 4096
}

resource "aws_key_pair" "k3s_node" {
  key_name   = "filmstars-${var.environment}-k3s-node"
  public_key = tls_private_key.ssh.public_key_openssh

  tags = merge(var.tags, {
    Name = "filmstars-${var.environment}-k3s-node-key"
  })
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

resource "aws_instance" "k3s_node" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.instance_type
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.security_group_id]
  key_name                    = aws_key_pair.k3s_node.key_name
  associate_public_ip_address = true

  root_block_device {
    volume_size = var.volume_size
    volume_type = "gp3"
  }

  tags = merge(var.tags, {
    Name = "filmstars-${var.environment}-k3s-node"
  })
}

resource "aws_eip" "k3s_node" {
  instance = aws_instance.k3s_node.id
  domain   = "vpc"

  tags = merge(var.tags, {
    Name = "filmstars-${var.environment}-k3s-node-eip"
  })
}
