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
  ('Misión Imposible: Sentencia Final', 'Ethan Hunt enfrenta su misión más peligrosa.', 'ESTRENO', 'Acción', 163, 'https://image.tmdb.org/t/p/w500/mision-imposible.jpg', '2026-06-01'),
  ('Dune: Parte Tres', 'Paul Atreides lidera la rebelión final.', 'ESTRENO', 'Ciencia Ficción', 155, 'https://image.tmdb.org/t/p/w500/dune3.jpg', '2026-06-03'),
  ('Deadpool & Wolverine', 'Los antihéroes más divertidos juntos.', 'ESTRENO', 'Acción', 128, 'https://image.tmdb.org/t/p/w500/deadpool3.jpg', '2026-06-05'),
  ('Inside Out 3', 'Las emociones enfrentan nuevos desafíos.', 'PREVENTA', 'Animación', 100, 'https://image.tmdb.org/t/p/w500/inside-out-3.jpg', '2026-07-15'),
  ('Avatar: Fuego y Ceniza', 'Jake Sully explora nuevos mundos.', 'PREVENTA', 'Ciencia Ficción', 170, 'https://image.tmdb.org/t/p/w500/avatar3.jpg', '2026-08-01'),
  ('El Gran Gatsby 2026', 'Una nueva adaptación del clásico.', 'PREVENTA', 'Drama', 140, 'https://image.tmdb.org/t/p/w500/gatsby2.jpg', '2026-07-20'),
  ('El Rey León (2024)', 'Simba regresa a la sabana.', 'REESTRENO', 'Animación', 118, 'https://image.tmdb.org/t/p/w500/rey-leon.jpg', '2024-12-20'),
  ('Interstellar (Remasterizada)', 'Cooper viaja más allá de las estrellas.', 'REESTRENO', 'Ciencia Ficción', 169, 'https://image.tmdb.org/t/p/w500/interstellar.jpg', '2025-03-15'),
  ('Matrix Resurrecciones Plus', 'Neo despierta de nuevo.', 'REESTRENO', 'Acción', 148, 'https://image.tmdb.org/t/p/w500/matrix4.jpg', '2025-09-10');
