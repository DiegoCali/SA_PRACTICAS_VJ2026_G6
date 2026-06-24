output "public_ip" {
  description = "IP pública estable (Elastic IP) del nodo k3s"
  value       = aws_eip.k3s_node.public_ip
}

output "private_ip" {
  value = aws_instance.k3s_node.private_ip
}

output "instance_id" {
  value = aws_instance.k3s_node.id
}

output "private_key_pem" {
  description = "Llave privada SSH generada por Terraform para conectarse al nodo. Nunca debe imprimirse en logs."
  value       = tls_private_key.ssh.private_key_pem
  sensitive   = true
}

output "public_key_openssh" {
  value = tls_private_key.ssh.public_key_openssh
}
