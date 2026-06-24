output "public_ip" {
  value = module.k3s_node.public_ip
}

output "private_ip" {
  value = module.k3s_node.private_ip
}

output "instance_id" {
  value = module.k3s_node.instance_id
}

output "private_key_pem" {
  value     = module.k3s_node.private_key_pem
  sensitive = true
}
