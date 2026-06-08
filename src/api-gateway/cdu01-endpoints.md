# Testing - API Gateway (CDU01)

Base URL: `http://localhost:3000`

Asegúrate de tener los contenedores corriendo antes de probar:

```bash
# Primera vez o después de cambiar código — construye las imágenes y levanta en background
docker compose -f docker-compose.local.yml up --build -d

# Levantar sin reconstruir (ya tienes las imágenes) — más rápido
docker compose -f docker-compose.local.yml up -d

# Ver logs en tiempo real de todos los servicios
docker compose -f docker-compose.local.yml logs -f

# Parar sin borrar datos
docker compose -f docker-compose.local.yml down

# Parar Y borrar la base de datos — el init.sql se vuelve a ejecutar al subir de nuevo
docker compose -f docker-compose.local.yml down -v
```

---

## Ver ciudades disponibles

**`GET /ciudades`**

| Campo  | Valor                            |
| ------ | -------------------------------- |
| Método | GET                              |
| URL    | `http://localhost:3000/ciudades` |
| Body   | ninguno                          |

**Respuesta esperada `200 OK`:**
```json
{
  "ciudades": [
    { "id": 1, "nombre": "Ciudad de Guatemala" },
    { "id": 2, "nombre": "Quetzaltenango" },
    { "id": 3, "nombre": "Escuintla" }
  ]
}
```

**Casos de borde:**

| Caso            | Descripción                                          |
| --------------- | ---------------------------------------------------- |
| Respuesta vacía | Si la tabla ciudad está vacía → `{ "ciudades": [] }` |

---

## Ver cines de una ciudad

**`GET /ciudades/:ciudadId/cines`**

| Campo      | Valor                                    |
| ---------- | ---------------------------------------- |
| Método     | GET                                      |
| URL        | `http://localhost:3000/ciudades/1/cines` |
| Path param | `ciudadId = 1` (Ciudad de Guatemala)     |
| Body       | ninguno                                  |

**Respuesta esperada `200 OK`:**
```json
{
  "cines": [
    {
      "id": 1,
      "nombre": "Cinepolis Oakland Mall",
      "direccion": "Blvd. Los Próceres, Z.10, Guatemala",
      "funciones_count": 5
    },
    {
      "id": 2,
      "nombre": "Cinepolis Miraflores",
      "direccion": "Calzada Roosevelt Z.11, Guatemala",
      "funciones_count": 2
    },
    {
      "id": 3,
      "nombre": "Cine Grand Pradera",
      "direccion": "Pradera Concepción, Mixco",
      "funciones_count": 1
    }
  ]
}
```

**Variantes a probar:**

| URL                  | Resultado esperado                     |
| -------------------- | -------------------------------------- |
| `/ciudades/1/cines`  | 3 cines de Ciudad de Guatemala         |
| `/ciudades/2/cines`  | 1 cine (Cinepolis Xela)                |
| `/ciudades/3/cines`  | 1 cine (Multicines Escuintla)          |
| `/ciudades/99/cines` | `{ "cines": [] }` - ciudad inexistente |
| `/ciudades/0/cines`  | `{ "cines": [] }` - ID 0 no existe     |

**Casos de error:**

| URL                   | Error             | Motivo                         |
| --------------------- | ----------------- | ------------------------------ |
| `/ciudades/abc/cines` | `400 Bad Request` | `ciudadId` no es número entero |
| `/ciudades/1.5/cines` | `400 Bad Request` | `ciudadId` no es entero        |

---

## Ver funciones de un cine

**`GET /cines/:cineId/funciones`**

| Campo        | Valor                                                                       |
| ------------ | --------------------------------------------------------------------------- |
| Método       | GET                                                                         |
| URL          | `http://localhost:3000/cines/1/funciones`                                   |
| Path param   | `cineId = 1` (Oakland Mall)                                                 |
| Query params | opcionales: `fecha` (YYYY-MM-DD), `tipo` (ESTRENO \| PREVENTA \| REESTRENO) |
| Body         | ninguno                                                                     |

**Respuesta esperada `200 OK` (sin filtros):**
```json
{
  "funciones": [
    {
      "id": 1,
      "pelicula_id": 101,
      "titulo_pelicula": "Misión Imposible: Sentencia Final",
      "sala": "Sala 1",
      "horario": "2026-06-07T20:00:00.000Z",
      "tipo": "ESTRENO"
    },
    {
      "id": 3,
      "pelicula_id": 103,
      "titulo_pelicula": "El Rey León (2024)",
      "sala": "Sala 2",
      "horario": "2026-06-07T21:00:00.000Z",
      "tipo": "REESTRENO"
    },
    {
      "id": 5,
      "pelicula_id": 104,
      "titulo_pelicula": "Dune: Parte Tres",
      "sala": "Sala 3",
      "horario": "2026-06-07T22:00:00.000Z",
      "tipo": "ESTRENO"
    }
  ]
}
```

**Variantes a probar:**

| URL                                                | Resultado esperado                            |
| -------------------------------------------------- | --------------------------------------------- |
| `/cines/1/funciones`                               | Todas las funciones del cine 1 (Oakland Mall) |
| `/cines/1/funciones?tipo=ESTRENO`                  | Solo estrenos del cine 1                      |
| `/cines/1/funciones?tipo=PREVENTA`                 | Solo pre-ventas del cine 1                    |
| `/cines/1/funciones?tipo=REESTRENO`                | Solo re-estrenos del cine 1                   |
| `/cines/1/funciones?fecha=2026-06-06`              | Funciones del día 2026-06-06 en cine 1        |
| `/cines/1/funciones?tipo=ESTRENO&fecha=2026-06-06` | Estrenos del día en cine 1                    |
| `/cines/2/funciones`                               | 2 funciones (Miraflores)                      |
| `/cines/4/funciones`                               | 1 función (Cinepolis Xela)                    |
| `/cines/99/funciones`                              | `{ "funciones": [] }` - cine inexistente      |
| `/cines/1/funciones?tipo=ESTRENO&tipo=PREVENTA`    | Solo toma el primer valor                     |

**Casos de error:**

| URL                               | Error             | Motivo                                  |
| --------------------------------- | ----------------- | --------------------------------------- |
| `/cines/abc/funciones`            | `400 Bad Request` | `cineId` no es entero                   |
| `/cines/1/funciones?tipo=ACCION`  | `400 Bad Request` | `tipo` no es ESTRENO/PREVENTA/REESTRENO |
| `/cines/1/funciones?tipo=estreno` | `400 Bad Request` | `tipo` es case-sensitive                |

---

## Ver detalle de una función

**`GET /funciones/:funcionId`**

| Campo      | Valor                               |
| ---------- | ----------------------------------- |
| Método     | GET                                 |
| URL        | `http://localhost:3000/funciones/1` |
| Path param | `funcionId = 1`                     |
| Body       | ninguno                             |

**Respuesta esperada `200 OK`:**
```json
{
  "id": 1,
  "pelicula_id": 101,
  "titulo_pelicula": "Misión Imposible: Sentencia Final",
  "sala_id": 1,
  "sala": "Sala 1",
  "horario": "2026-06-07T20:00:00.000Z",
  "tipo": "ESTRENO",
  "asientos_disponibles": 95,
  "asientos_totales": 120,
  "agotada": false
}
```

**Variantes a probar (una por una):**

| URL               | Resultado esperado                       |
| ----------------- | ---------------------------------------- |
| `/funciones/1`    | Misión Imposible, Sala 1, Oakland Mall   |
| `/funciones/2`    | Deadpool & Wolverine, Sala 1 (PREVENTA)  |
| `/funciones/3`    | El Rey León, Sala 2 (REESTRENO)          |
| `/funciones/5`    | Dune: Parte Tres, Sala 3 (capacidad 200) |
| `/funciones/9`    | Dune: Parte Tres, Cinepolis Xela         |
| `/funciones/10`   | Inside Out 3, Multicines Escuintla       |
| `/funciones/1000` | Error gRPC - función no encontrada       |
| `/funciones/0`    | Error gRPC - función no encontrada       |

> Antes del fix de `keepCase`, los IDs 1000 y 0 retornaban el mismo resultado que id=1. Después del fix, cada ID devuelve el registro correcto o un error.

**Casos de error:**

| URL              | Error             | Motivo                               |
| ---------------- | ----------------- | ------------------------------------ |
| `/funciones/abc` | `400 Bad Request` | `funcionId` no es entero             |
| `/funciones/-1`  | `400 Bad Request` | validación `@IsPositive()` en el DTO |

---

## IDs de seed data (referencia rápida)

### Ciudades
| id  | nombre              |
| --- | ------------------- |
| 1   | Ciudad de Guatemala |
| 2   | Quetzaltenango      |
| 3   | Escuintla           |

### Cines
| id  | nombre                 | ciudad_id |
| --- | ---------------------- | --------- |
| 1   | Cinepolis Oakland Mall | 1         |
| 2   | Cinepolis Miraflores   | 1         |
| 3   | Cine Grand Pradera     | 1         |
| 4   | Cinepolis Xela         | 2         |
| 5   | Multicines Escuintla   | 3         |

### Salas
| id  | nombre | capacidad | cine_id |
| --- | ------ | --------- | ------- |
| 1   | Sala 1 | 120       | 1       |
| 2   | Sala 2 | 80        | 1       |
| 3   | Sala 3 | 200       | 1       |
| 4   | Sala 1 | 100       | 2       |
| 5   | Sala 2 | 90        | 2       |
| 6   | Sala 1 | 110       | 3       |
| 7   | Sala 1 | 130       | 4       |
| 8   | Sala 1 | 95        | 5       |

### Funciones
| id  | título_pelicula                   | sala_id | cine                    | tipo      | agotada |
| --- | --------------------------------- | ------- | ----------------------- | --------- | ------- |
| 1   | Misión Imposible: Sentencia Final | 1       | Oakland Mall S1         | ESTRENO   | false   |
| 2   | Deadpool & Wolverine              | 1       | Oakland Mall S1         | PREVENTA  | false   |
| 3   | El Rey León (2024)                | 2       | Oakland Mall S2         | REESTRENO | false   |
| 4   | Misión Imposible: Sentencia Final | 2       | Oakland Mall S2         | ESTRENO   | false   |
| 5   | Dune: Parte Tres                  | 3       | Oakland Mall S3         | ESTRENO   | false   |
| 6   | Misión Imposible: Sentencia Final | 4       | Miraflores S1           | ESTRENO   | false   |
| 7   | Inside Out 3                      | 5       | Miraflores S2           | PREVENTA  | false   |
| 8   | El Rey León (2024)                | 6       | Grand Pradera S1        | REESTRENO | false   |
| 9   | Dune: Parte Tres                  | 7       | Cinepolis Xela S1       | ESTRENO   | false   |
| 10  | Inside Out 3                      | 8       | Multicines Escuintla S1 | PREVENTA  | false   |
