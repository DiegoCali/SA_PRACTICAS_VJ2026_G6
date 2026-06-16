CREATE TABLE IF NOT EXISTS ciudad (
  id       SERIAL PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL,
  activa   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS cine (
  id         SERIAL PRIMARY KEY,
  nombre     VARCHAR(150) NOT NULL,
  direccion  TEXT NOT NULL,
  ciudad_id  INT NOT NULL REFERENCES ciudad(id),
  activo     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS sala (
  id                SERIAL PRIMARY KEY,
  nombre            VARCHAR(50) NOT NULL,
  capacidad         INT NOT NULL,
  filas             INT NOT NULL DEFAULT 8,
  asientos_por_fila INT NOT NULL DEFAULT 12,
  cine_id           INT NOT NULL REFERENCES cine(id)
);

-- pelicula_id es referencia lógica al servicio CDU02; no FK real.
CREATE TABLE IF NOT EXISTS funcion (
  id                    SERIAL PRIMARY KEY,
  sala_id               INT NOT NULL REFERENCES sala(id),
  pelicula_id           INT NOT NULL,
  horario               TIMESTAMP NOT NULL,
  asientos_disponibles  INT NOT NULL,
  precio                INT NOT NULL DEFAULT 55,
  formato               VARCHAR(10) NOT NULL DEFAULT '2D',
  idioma                VARCHAR(10) NOT NULL DEFAULT 'ESP',
  activa                BOOLEAN NOT NULL DEFAULT TRUE
);

ALTER TABLE funcion ADD COLUMN IF NOT EXISTS precio INT NOT NULL DEFAULT 55;
ALTER TABLE funcion ADD COLUMN IF NOT EXISTS formato VARCHAR(10) NOT NULL DEFAULT '2D';
ALTER TABLE funcion ADD COLUMN IF NOT EXISTS idioma VARCHAR(10) NOT NULL DEFAULT 'ESP';

-- Seed data
INSERT INTO ciudad (nombre) VALUES
  ('Ciudad de Guatemala'),
  ('Quetzaltenango'),
  ('Escuintla');

INSERT INTO cine (nombre, direccion, ciudad_id) VALUES
  ('Cinepolis Oakland Mall',   'Blvd. Los Próceres, Z.10, Guatemala',      1),
  ('Cinepolis Miraflores',     'Calzada Roosevelt Z.11, Guatemala',         1),
  ('Cine Grand Pradera',       'Pradera Concepción, Mixco',                  1),
  ('Cinepolis Xela',           '4a. Calle 14-35, Z.3, Quetzaltenango',     2),
  ('Multicines Escuintla',     '4a. Av. 4-50, Z.1, Escuintla',             3);

INSERT INTO sala (nombre, capacidad, filas, asientos_por_fila, cine_id) VALUES
  ('Sala 1', 120, 10, 12, 1),
  ('Sala 2', 80,   8, 10, 1),
  ('Sala 3', 200, 10, 20, 1),
  ('Sala 1', 100, 10, 10, 2),
  ('Sala 2', 90,   9, 10, 2),
  ('Sala 1', 150, 10, 15, 3),
  ('Sala 1', 110, 10, 11, 4),
  ('Sala 1', 96,   8, 12, 5);

-- Horarios en UTC (Guatemala = UTC-6): 20:00 UTC = 14:00 GT, 23:00 UTC = 17:00 GT, 02:30 UTC = 20:30 GT
-- pelicula_id referencia IDs reales del peliculas-categoria-service (SERIAL 1..N)
-- 1=Misión Imposible  2=Dune  3=Deadpool  4=Spider-Man  5=Alien Romulus  6=Conclave
-- 7=Furiosa  8=Planeta Simios  9=Twisters  10=4 Fantásticos  11=Capitán América  12=Mufasa
-- 13=Inside Out 2  14=Avatar  15=Avengers SW  16=Toy Story 5  17=Frozen 2  18=Jurassic World
-- 19=Star Wars  20=The Batman 2  21=Wicked 2  22=Gladiador 2
-- 23=El Rey León  24=Interstellar  25=Matrix  26=Caballero Noche  27=Schindler  28=Titanic  29=2001  30=El Padrino
INSERT INTO funcion (sala_id, pelicula_id, horario, asientos_disponibles) VALUES
  -- Oakland Mall (cine 1) - Sala 1
  (1, 1, '2026-06-19 20:00:00', 95),
  (1, 3, '2026-06-19 23:00:00', 120),
  (1, 7, '2026-06-20 02:30:00', 100),
  (1, 1, '2026-06-20 14:00:00', 120),
  (1, 4, '2026-06-20 17:00:00', 120),
  -- Oakland Mall (cine 1) - Sala 2
  (2, 7, '2026-06-19 21:00:00', 40),
  (2, 1, '2026-06-20 02:30:00', 80),
  (2, 2, '2026-06-20 14:00:00', 80),
  (2, 3, '2026-06-20 17:00:00', 80),
  (2, 4, '2026-06-20 20:00:00', 80),
  -- Oakland Mall (cine 1) - Sala 3
  (3, 2, '2026-06-19 22:00:00', 175),
  (3, 1, '2026-06-20 02:00:00', 200),
  (3, 3, '2026-06-20 14:00:00', 200),
  (3, 7, '2026-06-20 17:00:00', 200),
  -- Miraflores (cine 2) - Sala 1
  (4, 1, '2026-06-20 01:00:00', 100),
  (4, 3, '2026-06-20 14:00:00', 100),
  (4, 7, '2026-06-20 17:00:00', 100),
  (4, 2, '2026-06-20 20:00:00', 100),
  -- Miraflores (cine 2) - Sala 2
  (5, 4, '2026-06-19 20:00:00', 60),
  (5, 1, '2026-06-20 14:00:00', 90),
  (5, 3, '2026-06-20 17:00:00', 90),
  (5, 7, '2026-06-20 20:00:00', 90),
  -- Grand Pradera (cine 3) - Sala 1
  (6, 7, '2026-06-20 00:30:00', 120),
  (6, 1, '2026-06-20 14:00:00', 150),
  (6, 2, '2026-06-20 17:00:00', 150),
  (6, 4, '2026-06-20 20:00:00', 150),
  -- Cinepolis Xela (cine 4) - Sala 1
  (7, 2, '2026-06-20 21:00:00', 85),
  (7, 1, '2026-06-20 14:00:00', 110),
  (7, 3, '2026-06-20 17:00:00', 110),
  -- Multicines Escuintla (cine 5) - Sala 1
  (8, 4, '2026-06-20 20:00:00', 70),
  (8, 1, '2026-06-20 14:00:00', 95),
  (8, 7, '2026-06-20 17:00:00', 95);

-- Funciones para películas 5-12 (estrenos sin cobertura), 13-22 (preventas) y 23-30 (reestrenos)
INSERT INTO funcion (sala_id, pelicula_id, horario, asientos_disponibles, formato, idioma) VALUES
  -- id 5 Alien: Romulus
  (3, 5, '2026-06-20 20:00:00', 200, '2D', 'ESP'),
  (3, 5, '2026-06-20 23:00:00', 200, '2D', 'SUB'),
  (6, 5, '2026-06-21 20:00:00', 150, '2D', 'ESP'),

  -- id 6 Conclave
  (1, 6, '2026-06-20 20:00:00', 120, '2D', 'SUB'),
  (4, 6, '2026-06-21 23:00:00', 100, '2D', 'SUB'),
  (7, 6, '2026-06-21 20:00:00', 110, '2D', 'SUB'),

  -- id 8 El Planeta de los Simios: Nuevo Reino
  (3, 8, '2026-06-20 23:00:00', 200, '3D', 'ESP'),
  (6, 8, '2026-06-21 23:00:00', 150, '3D', 'ESP'),
  (7, 8, '2026-06-20 23:00:00', 110, '2D', 'SUB'),

  -- id 9 Twisters
  (3, 9, '2026-06-21 20:00:00', 200, 'IMAX', 'ESP'),
  (5, 9, '2026-06-20 20:00:00', 90, '2D', 'ESP'),
  (8, 9, '2026-06-21 20:00:00', 96, '2D', 'SUB'),

  -- id 10 Los Cuatro Fantásticos: Primeros Pasos
  (3, 10, '2026-06-20 02:30:00', 200, '3D', 'ESP'),
  (6, 10, '2026-06-20 20:00:00', 150, '3D', 'ESP'),
  (4, 10, '2026-06-21 20:00:00', 100, '2D', 'SUB'),

  -- id 11 Capitán América: Brave New World
  (2, 11, '2026-06-20 20:00:00', 80, '2D', 'ESP'),
  (5, 11, '2026-06-21 23:00:00', 90, '2D', 'ESP'),
  (8, 11, '2026-06-20 23:00:00', 96, '2D', 'SUB'),

  -- id 12 Mufasa: El Rey León
  (1, 12, '2026-06-20 23:00:00', 120, '3D', 'ESP'),
  (6, 12, '2026-06-21 02:30:00', 150, '3D', 'ESP'),
  (7, 12, '2026-06-21 23:00:00', 110, '2D', 'ESP'),

  -- id 13 Inside Out 2
  (2, 13, '2026-06-20 20:00:00', 80, '2D', 'ESP'),
  (6, 13, '2026-06-20 23:00:00', 150, '2D', 'ESP'),
  (8, 13, '2026-06-21 20:00:00', 96, '2D', 'ESP'),

  -- id 14 Avatar: Fuego y Ceniza
  (3, 14, '2026-06-21 02:30:00', 200, 'IMAX', 'ESP'),
  (6, 14, '2026-06-21 20:00:00', 150, 'IMAX', 'SUB'),

  -- id 15 Avengers: Secret Wars
  (3, 15, '2026-06-20 20:00:00', 200, '3D', 'ESP'),
  (3, 15, '2026-06-21 20:00:00', 200, '3D', 'SUB'),
  (7, 15, '2026-06-20 20:00:00', 110, '2D', 'ESP'),

  -- id 16 Toy Story 5
  (1, 16, '2026-06-20 20:00:00', 120, '3D', 'ESP'),
  (4, 16, '2026-06-21 20:00:00', 100, '2D', 'ESP'),

  -- id 17 Frozen 2
  (2, 17, '2026-06-21 20:00:00', 80, '3D', 'ESP'),
  (8, 17, '2026-06-20 20:00:00', 96, '2D', 'ESP'),

  -- id 18 Jurassic World: Rebirth
  (6, 18, '2026-06-20 02:30:00', 150, '3D', 'ESP'),
  (5, 18, '2026-06-21 20:00:00', 90, '2D', 'SUB'),

  -- id 19 Star Wars: Amanecer de los Jedi
  (3, 19, '2026-06-21 23:00:00', 200, 'IMAX', 'SUB'),
  (7, 19, '2026-06-21 23:00:00', 110, '2D', 'ESP'),

  -- id 20 The Batman 2
  (1, 20, '2026-06-21 02:30:00', 120, '2D', 'SUB'),
  (4, 20, '2026-06-20 23:00:00', 100, '2D', 'SUB'),
  (8, 20, '2026-06-21 23:00:00', 96, '2D', 'ESP'),

  -- id 21 Wicked: Parte Dos
  (2, 21, '2026-06-20 23:00:00', 80, '2D', 'SUB'),
  (5, 21, '2026-06-21 02:30:00', 90, '2D', 'ESP'),

  -- id 22 Gladiador 2
  (6, 22, '2026-06-20 23:00:00', 150, '2D', 'ESP'),
  (7, 22, '2026-06-20 02:30:00', 110, '2D', 'SUB'),
  (8, 22, '2026-06-21 02:30:00', 96, '2D', 'ESP'),

  -- id 23 El Rey León (Edición Especial)
  (1, 23, '2026-06-20 20:00:00', 120, '2D', 'ESP'),
  (4, 23, '2026-06-21 20:00:00', 100, '2D', 'ESP'),

  -- id 24 Interstellar (Remasterizada 4K)
  (1, 24, '2026-06-21 23:00:00', 120, 'IMAX', 'SUB'),
  (7, 24, '2026-06-20 23:00:00', 110, '2D', 'SUB'),

  -- id 25 Matrix (Edición 25 Aniversario)
  (4, 25, '2026-06-20 02:30:00', 100, '2D', 'SUB'),
  (8, 25, '2026-06-21 23:00:00', 96, '2D', 'SUB'),

  -- id 26 El Caballero de la Noche (4K)
  (1, 26, '2026-06-21 20:00:00', 120, 'IMAX', 'SUB'),
  (7, 26, '2026-06-21 02:30:00', 110, '2D', 'SUB'),

  -- id 27 La Lista de Schindler (Restaurada)
  (2, 27, '2026-06-21 02:30:00', 80, '2D', 'SUB'),
  (4, 27, '2026-06-21 02:30:00', 100, '2D', 'SUB'),

  -- id 28 Titanic (Edición 30 Aniversario)
  (5, 28, '2026-06-20 02:30:00', 90, 'IMAX', 'SUB'),
  (8, 28, '2026-06-20 02:30:00', 96, '2D', 'ESP'),

  -- id 29 2001: Odisea en el Espacio (4K)
  (2, 29, '2026-06-21 23:00:00', 80, '2D', 'SUB'),
  (7, 29, '2026-06-20 02:30:00', 110, '2D', 'SUB'),

  -- id 30 El Padrino (Edición Aniversario)
  (1, 30, '2026-06-20 02:30:00', 120, '2D', 'ESP'),
  (5, 30, '2026-06-21 23:00:00', 90, '2D', 'ESP');
