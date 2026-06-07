# Selección de asientos
## Levantar servicio
```sh
# Construir y levantar los contenedores
docker-compose up -d --build

# Verificar que los contenedores estén corriendo
docker-compose ps

# Ver logs del backend
docker-compose logs -f backend
```
Servicios que se levantan:
* PostgreSQL en localhost:5432
* Backend NestJS en localhost:3001

**Crear reserva**
```sh
curl.exe -X POST http://localhost:3001/api/v1/seleccionar -H "Content-Type: application/json" -d "{\"salaId\": \"1\", \"usuarioId\": \"1\", \"funcionId\": \"1\", \"asientosIds\": [\"A1\", \"A2\"]}"
```
Resultado esperado:
```
{
  "success": true,
  "reservaId": "abc-123-def",
  "salaId": "1",
  "usuarioId": "1",
  "funcionId": "1",
  "asientos": ["A1", "A2"],
  "expiraEn": "2026-06-07T...",
  "mensaje": "Asientos reservados temporalmente por 10 minutos"
}
```

## Comandos docker
| Comando | Descipcion |
|---------|------------|
|docker-compose up -d	|Levantar servicios en background|
|docker-compose down	|Detener servicios|
|docker-compose down -v	|Detener y eliminar volúmenes (borra BD)|
|docker-compose restart backend|	Reiniciar solo el backend|