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
  id         SERIAL PRIMARY KEY,
  nombre     VARCHAR(50) NOT NULL,
  capacidad  INT NOT NULL,
  cine_id    INT NOT NULL REFERENCES cine(id)
);

-- pelicula_id es referencia lógica al servicio CDU02; no FK real.
CREATE TABLE IF NOT EXISTS funcion (
  id                    SERIAL PRIMARY KEY,
  sala_id               INT NOT NULL REFERENCES sala(id),
  pelicula_id           INT NOT NULL,
  titulo_pelicula       VARCHAR(200) NOT NULL,
  horario               TIMESTAMP NOT NULL,
  tipo                  VARCHAR(20) NOT NULL CHECK (tipo IN ('ESTRENO','PREVENTA','REESTRENO')),
  asientos_disponibles  INT NOT NULL,
  activa                BOOLEAN NOT NULL DEFAULT TRUE
);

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

INSERT INTO sala (nombre, capacidad, cine_id) VALUES
  ('Sala 1', 120, 1),
  ('Sala 2', 80,  1),
  ('Sala 3', 200, 1),
  ('Sala 1', 100, 2),
  ('Sala 2', 90,  2),
  ('Sala 1', 150, 3),
  ('Sala 1', 110, 4),
  ('Sala 1', 95,  5);

-- Horarios en UTC (Guatemala = UTC-6): 20:00 UTC = 14:00 GT, 23:00 UTC = 17:00 GT, 02:30 UTC = 20:30 GT
INSERT INTO funcion (sala_id, pelicula_id, titulo_pelicula, horario, tipo, asientos_disponibles) VALUES
  (1, 101, 'Misión Imposible: Sentencia Final',  '2026-06-07 20:00:00', 'ESTRENO',   95),
  (1, 102, 'Deadpool & Wolverine',               '2026-06-07 23:00:00', 'PREVENTA',  120),
  (2, 103, 'El Rey León (2024)',                 '2026-06-07 21:00:00', 'REESTRENO', 40),
  (2, 101, 'Misión Imposible: Sentencia Final',  '2026-06-08 02:30:00', 'ESTRENO',   80),
  (3, 104, 'Dune: Parte Tres',                   '2026-06-07 22:00:00', 'ESTRENO',   175),
  (4, 101, 'Misión Imposible: Sentencia Final',  '2026-06-08 01:00:00', 'ESTRENO',   100),
  (5, 105, 'Inside Out 3',                       '2026-06-07 20:00:00', 'PREVENTA',  60),
  (6, 103, 'El Rey León (2024)',                 '2026-06-08 00:30:00', 'REESTRENO', 120),
  (7, 104, 'Dune: Parte Tres',                   '2026-06-08 21:00:00', 'ESTRENO',   85),
  (8, 105, 'Inside Out 3',                       '2026-06-08 20:00:00', 'PREVENTA',  70);
