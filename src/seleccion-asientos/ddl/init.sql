-- =====================================================
-- MICROSERVICIO: seleccion-asientos
-- SOLO TABLA DE RESERVAS
-- Los asientos son gestionados por el frontend
-- =====================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLA: reservas
-- =====================================================
CREATE TABLE reservas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    usuario_id VARCHAR(50) NOT NULL,
    funcion_id VARCHAR(50) NOT NULL,
    asientos JSONB NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion TIMESTAMP NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'pending_payment',
    asientos_en_uso JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_estado_reserva CHECK (estado IN ('pending_payment', 'confirmed', 'cancelled', 'expired'))
);

-- =====================================================
-- ÍNDICES
-- =====================================================
CREATE INDEX idx_reservas_usuario_id ON reservas(usuario_id);
CREATE INDEX idx_reservas_funcion_id ON reservas(funcion_id);
CREATE INDEX idx_reservas_estado ON reservas(estado);
CREATE INDEX idx_reservas_expiracion ON reservas(fecha_expiracion) WHERE estado = 'pending_payment';

-- =====================================================
-- FUNCIÓN: Limpiar reservas expiradas
-- =====================================================
CREATE OR REPLACE FUNCTION limpiar_reservas_expiradas()
RETURNS void AS $$
BEGIN
    UPDATE reservas
    SET estado = 'expired'
    WHERE estado = 'pending_payment'
      AND fecha_expiracion < NOW();
END;
$$ LANGUAGE plpgsql;