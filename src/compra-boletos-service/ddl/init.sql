CREATE TABLE IF NOT EXISTS compra (
  id SERIAL PRIMARY KEY,
  nitCliente VARCHAR(20) NOT NULL,
  nombreCliente VARCHAR(100) NOT NULL,
  direccion VARCHAR(200),
  estado VARCHAR(10) NOT NULL CHECK (estado IN ('PENDIENTE', 'COMPLETADA', 'CANCELADA')),
  total DECIMAL(10, 2) NOT NULL,
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pago (  
    id SERIAL PRIMARY KEY,
    idCompra INT NOT NULL,
    estado VARCHAR(10) NOT NULL CHECK (estado IN ('PENDIENTE', 'COMPLETADO', 'FALLIDO')),
    tipoTarjeta VARCHAR(20) NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idCompra) REFERENCES compra(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS boleto (
    id SERIAL PRIMARY KEY,
    public_id VARCHAR(36) UNIQUE,
    -- Other services soft reference serial pk??
    idCompra INT NOT NULL,
    idAsiento INT NOT NULL,
    idSala INT NOT NULL,
    idFuncion INT NOT NULL,
    codigoQR VARCHAR(500) NOT NULL UNIQUE,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_uso TIMESTAMP NULL,
    FOREIGN KEY (idCompra) REFERENCES compra(id) ON DELETE CASCADE
);

ALTER TABLE boleto ADD COLUMN IF NOT EXISTS public_id VARCHAR(36);
CREATE UNIQUE INDEX IF NOT EXISTS idx_boleto_public_id ON boleto(public_id);

CREATE INDEX idx_compra_nitCliente ON compra(nitCliente);
CREATE INDEX idx_compra_estado ON compra(estado);
CREATE INDEX idx_pago_estado ON pago(estado);
CREATE INDEX idx_pago_idCompra ON pago(idCompra);
CREATE INDEX idx_boleto_idCompra ON boleto(idCompra);
CREATE INDEX idx_boleto_idFuncion ON boleto(idFuncion);
CREATE INDEX idx_boleto_usado ON boleto(usado);

CREATE OR REPLACE FUNCTION actualizar_estado_compra()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.estado = 'COMPLETADO' THEN
        UPDATE compra
        SET estado = 'COMPLETADA'
        WHERE id = NEW.idCompra;
    ELSIF NEW.estado = 'FALLIDO' THEN
        UPDATE compra
        SET estado = 'CANCELADA'
        WHERE id = NEW.idCompra;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_actualizar_estado_compra
AFTER UPDATE ON pago
FOR EACH ROW
WHEN (OLD.estado IS DISTINCT FROM NEW.estado)
EXECUTE FUNCTION actualizar_estado_compra();
