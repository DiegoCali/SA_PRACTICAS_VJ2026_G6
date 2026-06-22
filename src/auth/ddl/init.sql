CREATE TABLE IF NOT EXISTS "user" (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'user'
);

CREATE INDEX idx_user_email ON "user"(email);
CREATE INDEX idx_user_rol ON "user"(rol);
