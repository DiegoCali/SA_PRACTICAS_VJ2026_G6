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
  -- ESTRENOS (12)
  ('Misión Imposible: Sentencia Final', 'Ethan Hunt enfrenta su misión definitiva contra una amenaza global sin precedentes.', 'ESTRENO', 'Acción', 163, 'https://m.media-amazon.com/images/M/MV5BMjQ3MzNlOTEtNGU5ZS00ODI0LTgxNDctMjA4MTUxMjY4NTU0XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-06-01'),
  ('Dune: Parte Tres', 'Paul Atreides lidera la rebelión final mientras navega entre profecías y poder absoluto.', 'ESTRENO', 'Ciencia Ficción', 155, 'https://m.media-amazon.com/images/M/MV5BNzBiMTQ0YjMtZDRhMC00ZDU4LTk3MDMtNWQxOGMwMjQzYjc4XkEyXkFqcGc@._V1_.jpg', '2026-06-03'),
  ('Deadpool & Wolverine', 'Deadpool recluta a un Wolverine reluctante en una aventura que salvará al universo Marvel.', 'ESTRENO', 'Acción', 128, 'https://m.media-amazon.com/images/M/MV5BZTk5ODY0MmQtMzA3Ni00NGY1LThiYzItZThiNjFiNDM4MTM3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-06-05'),
  ('Spider-Man: No Way Home', 'Peter Parker pide ayuda al Doctor Strange y abre las puertas del multiverso con consecuencias devastadoras.', 'ESTRENO', 'Acción', 148, 'https://m.media-amazon.com/images/I/81T0GmGsrZL._AC_UF894,1000_QL80_.jpg', '2026-06-10'),
  ('Alien: Romulus', 'Un grupo de jóvenes colonizadores se enfrenta a la forma de vida más aterradora del universo.', 'ESTRENO', 'Terror', 119, 'https://m.media-amazon.com/images/I/61s6okUC3GL._AC_UF894,1000_QL80_.jpg', '2026-06-12'),
  ('Conclave', 'Tras la muerte del Papa, cardenales de todo el mundo se reúnen en secreto para elegir al nuevo líder.', 'ESTRENO', 'Drama', 120, 'https://image.tmdb.org/t/p/original/vYEyxF1UT779RiEalpMjUT6kfdf.jpg', '2026-06-14'),
  ('Furiosa: De la Saga Mad Max', 'El origen de la legendaria Furiosa y su búsqueda de venganza en un mundo apocalíptico.', 'ESTRENO', 'Acción', 148, 'https://m.media-amazon.com/images/I/815gW+g-jxL.jpg', '2026-06-17'),
  ('El Planeta de los Simios: Nuevo Reino', 'Muchas generaciones después de César, un joven simio emprende un viaje que cambiará el mundo.', 'ESTRENO', 'Ciencia Ficción', 145, 'https://m.media-amazon.com/images/M/MV5BMWM2OGE0NjEtYmI2NS00NjcyLTkwMjktMWE5YzJkYTE2YjI3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-06-19'),
  ('Twisters', 'Una cazadora de tornados regresa al campo para enfrentar las tormentas más extremas de la historia.', 'ESTRENO', 'Acción', 123, 'https://m.media-amazon.com/images/M/MV5BNjM4MWEwMTEtNTcwYi00ZDI4LWEwMzUtNDMzODBhZmI5MWE1XkEyXkFqcGc@._V1_.jpg', '2026-06-21'),
  ('Los Cuatro Fantásticos: Primeros Pasos', 'Marvel presenta a su primera familia superpoderosa en una aventura cósmica sin igual.', 'ESTRENO', 'Acción', 130, 'https://image.tmdb.org/t/p/original/u6iFFGcOXk4d6C5pZes1qRgU8Nt.jpg', '2026-06-23'),
  ('Capitán América: Brave New World', 'Sam Wilson asume el manto del Capitán América en un mundo lleno de nuevas amenazas políticas.', 'ESTRENO', 'Acción', 118, 'https://m.media-amazon.com/images/M/MV5BNDRjY2E0ZmEtN2QwNi00NTEwLWI3MWItODNkMGYwYWFjNGE0XkEyXkFqcGc@._V1_.jpg', '2026-06-25'),
  ('Mufasa: El Rey León', 'Descubre el origen del legendario Mufasa y cómo se convirtió en el rey que todos conocemos.', 'ESTRENO', 'Animación', 118, 'https://m.media-amazon.com/images/I/71-ikxrE9VL._AC_UF894,1000_QL80_.jpg', '2026-06-28'),

  -- PREVENTAS (10)
  ('Inside Out 2', 'Riley llega a la adolescencia y sus emociones deben hacer espacio para otras nuevas y caóticas.', 'PREVENTA', 'Animación', 100, 'https://m.media-amazon.com/images/M/MV5BYWY3MDE2Y2UtOTE3Zi00MGUzLTg2MTItZjE1ZWVkMGVlODRmXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-08-15'),
  ('Avatar: Fuego y Ceniza', 'Jake Sully y Neytiri exploran un nuevo clan de Na''vi mientras una nueva amenaza acecha Pandora.', 'PREVENTA', 'Ciencia Ficción', 170, 'https://www.albacinema.com.gt/public/uploads/cartelera/1766153510-avatar_web.jpg', '2026-09-01'),
  ('Avengers: Secret Wars', 'El multiverso colapsa y los héroes de todos los universos deben unirse para salvar la realidad.', 'PREVENTA', 'Acción', 150, 'https://m.media-amazon.com/images/M/MV5BYTQyZTQ5MWQtN2M4NC00YWQwLTg3ZTctM2JiZDE4NDBkZDJkXkEyXkFqcGc@._V1_.jpg', '2026-09-15'),
  ('Toy Story 5', 'Woody, Buzz y toda la pandilla regresan para una nueva aventura emocionante y llena de nostalgia.', 'PREVENTA', 'Animación', 100, 'https://image.tmdb.org/t/p/original/eK9uMUhzmRoig3YNhv6jHcDSSrG.jpg', '2026-10-01'),
  ('Frozen 2', 'Elsa y Anna emprenden su aventura más peligrosa hacia tierras desconocidas más allá del reino.', 'PREVENTA', 'Animación', 105, 'https://cdn11.bigcommerce.com/s-ydriczk/images/stencil/1280w/products/89163/93967/Frozen-2-Advance-double-sided-original-movie-poster-buy-now-at-starstills__30985.1580206679.jpg?c=2', '2026-10-15'),
  ('Jurassic World: Rebirth', 'Cinco años después, tres extraños se embarcan en una misión para recuperar ADN de los tres mayores dinosaurios.', 'PREVENTA', 'Aventura', 130, 'https://cdn.europosters.eu/image/1300/276459.jpg', '2026-10-20'),
  ('Star Wars: Amanecer de los Jedi', 'Una nueva historia explora los orígenes de la Orden Jedi mucho antes de la saga Skywalker.', 'PREVENTA', 'Ciencia Ficción', 145, 'https://m.media-amazon.com/images/I/71p49yu5DML._AC_UF1000,1000_QL80_.jpg', '2026-11-01'),
  ('The Batman 2', 'Bruce Wayne enfrenta a un nuevo enemigo que amenaza con destruir Gotham desde sus cimientos.', 'PREVENTA', 'Acción', 155, 'https://posterspy.com/wp-content/uploads/2025/08/batman2croc_deviant.jpg', '2026-11-15'),
  ('Wicked: Parte Dos', 'Elphaba y Glinda continúan su historia en la segunda parte de la aclamada adaptación musical.', 'PREVENTA', 'Drama', 135, 'https://static.posters.cz/image/1300/286774.jpg', '2026-12-01'),
  ('Gladiador 2', 'Lucius, sobrino de Maximus, lucha en los coliseos del Imperio Romano para cambiar el destino de Roma.', 'PREVENTA', 'Acción', 148, 'https://m.media-amazon.com/images/M/MV5BMDI0ZDVhZmYtMDEwMS00YTY2LWIzOTItYWIzNDdjZWY3MGEzXkEyXkFqcGc@._V1_.jpg', '2026-12-15'),

  -- REESTRENOS (8)
  ('El Rey León (Edición Especial)', 'El clásico inmortal de Disney regresa a la gran pantalla en una edición restaurada digitalmente.', 'REESTRENO', 'Animación', 89, 'https://m.media-amazon.com/images/M/MV5BZTA2NmUyMTgtMDhkNi00MzI2LWFhYzctMDgxMTI5MDJiMzc1XkEyXkFqcGc@._V1_.jpg', '2025-12-20'),
  ('Interstellar (Remasterizada 4K)', 'El viaje espacial más emocionante del cine moderno, ahora en calidad 4K Dolby Vision.', 'REESTRENO', 'Ciencia Ficción', 169, 'https://m.media-amazon.com/images/I/71JC2qvPx5L._AC_UF894,1000_QL80_.jpg', '2026-01-15'),
  ('Matrix (Edición 25 Aniversario)', 'La película que redefinió el género cyberpunk celebra 25 años con una edición especial en cines.', 'REESTRENO', 'Ciencia Ficción', 136, 'https://sm.ign.com/ign_es/screenshot/default/fe0hiusviaml5nj_mtu1.jpg', '2026-02-01'),
  ('El Caballero de la Noche (4K)', 'La obra maestra de Christopher Nolan regresa con calidad 4K y sonido Dolby Atmos remasterizado.', 'REESTRENO', 'Acción', 152, 'https://m.media-amazon.com/images/M/MV5BN2U3NmZjMTYtY2JhOS00NzU4LWJkMDAtZjFmZjAyN2ZlMTMxXkEyXkFqcGc@._V1_.jpg', '2026-02-15'),
  ('La Lista de Schindler (Restaurada)', 'El drama histórico más impactante de Spielberg, restaurado fotograma a fotograma para nuevas generaciones.', 'REESTRENO', 'Drama', 195, 'https://m.media-amazon.com/images/M/MV5BZTkzMjIwOWUtYmRkZS00ZDdjLThiOTQtNjk4ZmM5NTY1YWI1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', '2026-03-01'),
  ('Titanic (Edición 30 Aniversario)', 'La historia de amor más épica del cine celebra tres décadas con una proyección especial en IMAX.', 'REESTRENO', 'Drama', 194, 'https://i5.walmartimages.com/seo/Titanic-Movie-Poster-Print-Entertainment-Decor-Art-Poster-24x36-Unframed-Age-Adults-Rectangle-Best-Posters_0de43bad-4384-4511-b0ba-d707106ed276.1e21716b2679f5b00443dde65a510390.jpeg', '2026-03-15'),
  ('2001: Odisea en el Espacio (4K)', 'La visión profética de Stanley Kubrick sobre el futuro de la humanidad, ahora en resolución perfecta.', 'REESTRENO', 'Ciencia Ficción', 139, 'https://m.media-amazon.com/images/I/61VMT6lqBDL._AC_UF894,1000_QL80_.jpg', '2026-04-01'),
  ('El Padrino (Edición Aniversario)', '50 años del clásico inmortal de Coppola, restaurado y proyectado en cines seleccionados de todo el mundo.', 'REESTRENO', 'Drama', 175, 'https://image.tmdb.org/t/p/original/ApiEfzSkrqS4m1L5a2GwWXzIiAs.jpg', '2026-04-15');
