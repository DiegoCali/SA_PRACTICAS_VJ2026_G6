CREATE TABLE IF NOT EXISTS pelicula (
  id            SERIAL PRIMARY KEY,
  titulo        VARCHAR(200) NOT NULL,
  sinopsis      TEXT,
  categoria     VARCHAR(20) NOT NULL CHECK (categoria IN ('ESTRENO','PREVENTA','REESTRENO')),
  genero        VARCHAR(50),
  duracion      INT,
  poster_url    VARCHAR(500),
  fecha_estreno DATE,
  activa        BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO pelicula (titulo, sinopsis, categoria, genero, duracion, poster_url, fecha_estreno) VALUES
  ('Misión Imposible: Sentencia Final', 'Ethan Hunt enfrenta su misión más peligrosa.', 'ESTRENO', 'Acción', 163, 'https://m.media-amazon.com/images/M/MV5BMjQ3MzNlOTEtNGU5ZS00ODI0LTgxNDctMjA4MTUxMjY4NTU0XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-06-01'),
  ('Dune: Parte Tres', 'Paul Atreides lidera la rebelión final.', 'ESTRENO', 'Ciencia Ficción', 155, 'https://m.media-amazon.com/images/M/MV5BNzBiMTQ0YjMtZDRhMC00ZDU4LTk3MDMtNWQxOGMwMjQzYjc4XkEyXkFqcGc@._V1_.jpg', '2026-06-03'),
  ('Deadpool & Wolverine', 'Los antihéroes más divertidos juntos.', 'ESTRENO', 'Acción', 128, 'https://m.media-amazon.com/images/M/MV5BZTk5ODY0MmQtMzA3Ni00NGY1LThiYzItZThiNjFiNDM4MTM3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-06-05'),
  ('Inside Out 2', 'Las emociones enfrentan nuevos desafíos.', 'PREVENTA', 'Animación', 100, 'https://m.media-amazon.com/images/M/MV5BYWY3MDE2Y2UtOTE3Zi00MGUzLTg2MTItZjE1ZWVkMGVlODRmXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-07-15'),
  ('Avatar: Fuego y Ceniza', 'Jake Sully explora nuevos mundos.', 'PREVENTA', 'Ciencia Ficción', 170, 'https://www.albacinema.com.gt/public/uploads/cartelera/1766153510-avatar_web.jpg', '2026-08-01'),
  ('El Gran Gatsby 2026', 'Una nueva adaptación del clásico.', 'PREVENTA', 'Drama', 140, 'https://mir-s3-cdn-cf.behance.net/project_modules/hd_webp/a7350c9186433.560c9f1d670e4.jpg', '2026-07-20'),
  ('El Rey León (2024)', 'Simba regresa a la sabana.', 'REESTRENO', 'Animación', 118, 'https://m.media-amazon.com/images/M/MV5BZTA2NmUyMTgtMDhkNi00MzI2LWFhYzctMDgxMTI5MDJiMzc1XkEyXkFqcGc@._V1_.jpg', '2024-12-20'),
  ('Interstellar (Remasterizada)', 'Cooper viaja más allá de las estrellas.', 'REESTRENO', 'Ciencia Ficción', 169, 'https://m.media-amazon.com/images/I/71JC2qvPx5L._AC_UF894,1000_QL80_.jpg', '2025-03-15'),
  ('Matrix Resurrecciones Plus', 'Neo despierta de nuevo.', 'REESTRENO', 'Acción', 148, 'https://sm.ign.com/ign_es/screenshot/default/fe0hiusviaml5nj_mtu1.jpg', '2025-09-10');
