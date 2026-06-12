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
-- 1=Misión Imposible, 2=Dune Parte Tres, 3=Deadpool & Wolverine, 4=Inside Out 3, 7=El Rey León
INSERT INTO funcion (sala_id, pelicula_id, horario, asientos_disponibles) VALUES
  -- Oakland Mall (cine 1) - Sala 1
  (1, 1, '2026-06-13 20:00:00', 95),
  (1, 3, '2026-06-13 23:00:00', 120),
  (1, 7, '2026-06-14 02:30:00', 100),
  (1, 1, '2026-06-14 14:00:00', 120),
  (1, 4, '2026-06-14 17:00:00', 120),
  -- Oakland Mall (cine 1) - Sala 2
  (2, 7, '2026-06-13 21:00:00', 40),
  (2, 1, '2026-06-14 02:30:00', 80),
  (2, 2, '2026-06-14 14:00:00', 80),
  (2, 3, '2026-06-14 17:00:00', 80),
  (2, 4, '2026-06-14 20:00:00', 80),
  -- Oakland Mall (cine 1) - Sala 3
  (3, 2, '2026-06-13 22:00:00', 175),
  (3, 1, '2026-06-14 02:00:00', 200),
  (3, 3, '2026-06-14 14:00:00', 200),
  (3, 7, '2026-06-14 17:00:00', 200),
  -- Miraflores (cine 2) - Sala 1
  (4, 1, '2026-06-14 01:00:00', 100),
  (4, 3, '2026-06-14 14:00:00', 100),
  (4, 7, '2026-06-14 17:00:00', 100),
  (4, 2, '2026-06-14 20:00:00', 100),
  -- Miraflores (cine 2) - Sala 2
  (5, 4, '2026-06-13 20:00:00', 60),
  (5, 1, '2026-06-14 14:00:00', 90),
  (5, 3, '2026-06-14 17:00:00', 90),
  (5, 7, '2026-06-14 20:00:00', 90),
  -- Grand Pradera (cine 3) - Sala 1
  (6, 7, '2026-06-14 00:30:00', 120),
  (6, 1, '2026-06-14 14:00:00', 150),
  (6, 2, '2026-06-14 17:00:00', 150),
  (6, 4, '2026-06-14 20:00:00', 150),
  -- Cinepolis Xela (cine 4) - Sala 1
  (7, 2, '2026-06-14 21:00:00', 85),
  (7, 1, '2026-06-14 14:00:00', 110),
  (7, 3, '2026-06-14 17:00:00', 110),
  -- Multicines Escuintla (cine 5) - Sala 1
  (8, 4, '2026-06-14 20:00:00', 70),
  (8, 1, '2026-06-14 14:00:00', 95),
  (8, 7, '2026-06-14 17:00:00', 95);
