-- =====================================================
-- BASE DE DATOS COMPLETA - SISTEMA DE RESERVAS
-- Estructura exacta + Multi-tenant + Datos de prueba
-- =====================================================

-- =====================================================
-- 1. TABLAS BASE DEL SISTEMA
-- =====================================================

-- Roles
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT
);

-- Usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    rol_id INT REFERENCES roles(id), 
    dni VARCHAR(20) UNIQUE, 
    email VARCHAR(100) UNIQUE NOT NULL, 
    password_hash TEXT NOT NULL,
    nombre VARCHAR(100) NOT NULL, 
    apellido VARCHAR(100), 
    telefono VARCHAR(20), 
    avatar_url TEXT, 
    estado VARCHAR(20) DEFAULT 'activo', 
    ultimo_login TIMESTAMP WITH TIME ZONE, 
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, 
    actualizado_at TIMESTAMP WITH TIME ZONE
);

-- Perfiles de clientes
CREATE TABLE perfiles_clientes (
    usuario_id INT PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    fecha_nacimiento DATE,
    puntos_lealtad INT DEFAULT 0,
    preferencias_alergicas JSONB,
    canal_preferido VARCHAR(50)
);

-- Perfiles de staff
CREATE TABLE perfiles_staff (
    usuario_id INT PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    especialidad VARCHAR(100),
    fecha_contratacion DATE,
    vencimiento_carnet_salud DATE,
    sueldo_base DECIMAL(10, 2)
);

-- Restaurantes
CREATE TABLE restaurantes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion TEXT NOT NULL,
    telefono VARCHAR(20),
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Horarios de restaurante
CREATE TABLE horarios_restaurante (
    id SERIAL PRIMARY KEY,
    restaurante_id INT REFERENCES restaurantes(id) ON DELETE CASCADE,
    dia_semana INT CHECK (dia_semana BETWEEN 0 AND 6),
    hora_apertura TIME NOT NULL,
    hora_cierre TIME NOT NULL
);

-- Mesas
CREATE TABLE mesas (
    id SERIAL PRIMARY KEY,
    restaurante_id INT REFERENCES restaurantes(id) ON DELETE CASCADE,
    capacidad INT NOT NULL,
    estado VARCHAR(20) DEFAULT 'disponible'
);

-- Direcciones de cliente
CREATE TABLE direcciones_cliente (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    etiqueta VARCHAR(50),
    direccion_completa TEXT NOT NULL,
    coordenadas_latitud DECIMAL(10, 8),
    coordenadas_longitud DECIMAL(11, 8),
    es_principal BOOLEAN DEFAULT false
);

-- Reservas
CREATE TABLE reservas (
    id SERIAL PRIMARY KEY,
    restaurante_id INT REFERENCES restaurantes(id) NOT NULL,
    mesa_id INT REFERENCES mesas(id),
    usuario_id INT REFERENCES usuarios(id), 
    fecha DATE NOT NULL,
    personas INT NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    hora_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
    hora_final TIMESTAMP WITH TIME ZONE NOT NULL,
    token_reserva VARCHAR(64) UNIQUE NOT NULL,
    motivo_cancelacion TEXT,
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Datos de invitados
CREATE TABLE datos_invitados (
    id SERIAL PRIMARY KEY,
    reserva_id INT REFERENCES reservas(id) ON DELETE CASCADE,
    nombre_invitado VARCHAR(100) NOT NULL,
    email_invitado VARCHAR(100) NOT NULL,
    telefono_invitado VARCHAR(20) NOT NULL
);

-- Sesiones
CREATE TABLE sesiones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    token_dispositivo TEXT,
    data_temporal JSONB,
    expira_at TIMESTAMP WITH TIME ZONE NOT NULL,
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tickets de soporte
CREATE TABLE tickets_soporte (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
    email_contacto VARCHAR(100),
    asunto VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    estado VARCHAR(20) DEFAULT 'abierto',
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Logs de actividad
CREATE TABLE logs_actividad (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
    accion VARCHAR(100),
    tabla_afectada VARCHAR(50),
    detalles_json JSONB,
    ip_address VARCHAR(45),
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Verificaciones de email
CREATE TABLE email_verifications (
    email VARCHAR(100) PRIMARY KEY,
    codigo VARCHAR(10) NOT NULL,
    expira_at TIMESTAMP WITH TIME ZONE NOT NULL,
    intentos INT DEFAULT 0,
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Movimientos de puntos (lealtad)
CREATE TABLE movimientos_puntos (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('acreditacion', 'redencion')),
    puntos INT NOT NULL,
    descripcion TEXT,
    reserva_id INT REFERENCES reservas(id) ON DELETE SET NULL,
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. TABLAS MULTI-TENANT
-- =====================================================

-- Superadmins del sistema
CREATE TABLE system_admins (
    id SERIAL PRIMARY KEY,
    usuario_id INT UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    email VARCHAR(100) NOT NULL,
    nivel_accesso VARCHAR(20) DEFAULT 'total',
    activo BOOLEAN DEFAULT true,
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso TIMESTAMP WITH TIME ZONE
);

-- Cadenas de restaurantes
CREATE TABLE cadenas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    razon_social VARCHAR(150),
    ruc VARCHAR(20) UNIQUE,
    email_contacto VARCHAR(100),
    telefono VARCHAR(20),
    logo_url TEXT,
    esta_activa BOOLEAN DEFAULT true,
    configuraciones JSONB,
    creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    actualizado_at TIMESTAMP WITH TIME ZONE
);

-- =====================================================
-- 3. RELACIONES MULTI-TENANT
-- =====================================================

-- Agregar cadena_id a restaurantes
ALTER TABLE restaurantes ADD COLUMN cadena_id INT REFERENCES cadenas(id);

-- Agregar columnas de afiliación a usuarios
ALTER TABLE usuarios ADD COLUMN cadena_id INT REFERENCES cadenas(id);
ALTER TABLE usuarios ADD COLUMN restaurante_id INT REFERENCES restaurantes(id);

-- Índices
CREATE INDEX idx_usuarios_cadena ON usuarios(cadena_id);
CREATE INDEX idx_usuarios_restaurante ON usuarios(restaurante_id);

-- Actualizar restaurantes existentes
UPDATE restaurantes SET cadena_id = 1 WHERE cadena_id IS NULL;
ALTER TABLE restaurantes ALTER COLUMN cadena_id SET NOT NULL;

-- =====================================================
-- 4. ÍNDICES
-- =====================================================

CREATE INDEX idx_restaurantes_cadena ON restaurantes(cadena_id);
CREATE INDEX idx_usuarios_cadena ON usuarios(rol_id);
CREATE INDEX idx_reservas_fecha ON reservas(fecha);
CREATE INDEX idx_reservas_estado ON reservas(estado);
CREATE INDEX idx_reservas_usuario ON reservas(usuario_id);
CREATE INDEX idx_movimientos_puntos_usuario ON movimientos_puntos(usuario_id);
CREATE INDEX idx_sesiones_usuario ON sesiones(usuario_id);
CREATE INDEX idx_datos_invitados_reserva ON datos_invitados(reserva_id);

-- =====================================================
-- 5. DATOS DE PRUEBA - ROLES
-- =====================================================

INSERT INTO roles (nombre, descripcion) VALUES
    ('Administrador', 'Administrador del sistema'),
    ('Cliente', 'Cliente del restaurante'),
    ('Empleado', 'Empleado del restaurante'),
    ('Gerente', 'Gerente de restaurante')
ON CONFLICT (nombre) DO NOTHING;

-- =====================================================
-- 6. DATOS DE PRUEBA - CADENAS
-- =====================================================

INSERT INTO cadenas (nombre, razon_social, ruc, email_contacto, telefono, esta_activa) VALUES
    ('ADMINISTRADOR', 'Super Administrador del Sistema', '12345678901', 'admin@super.com', '999999999', true),
    ('Parrillas Deluxe', 'Parrillas Deluxe S.A.C.', '20547896321', 'contacto@parrilladeluxe.com', '012345678'),
    ('Sabor Norteño', 'Sabor Norteño E.I.R.L.', '20632154789', 'info@sabornorteno.com', '023456789'),
    ('Fast Food Express', 'Fast Food Express S.A.C.', '20789654123', 'ventas@fastfood.com', '034567890')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 7. DATOS DE PRUEBA - USUARIOS
-- =====================================================

-- Password: 123456 (hash de bcrypt)
INSERT INTO usuarios (rol_id, email, password_hash, nombre, apellido, telefono, dni, estado) VALUES
    (1, 'admin@super.com', '$2b$10$rBV2JzQxV3Gz7zNxX5YxO8VvYQ0Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y', 'Super', 'Admin', '999999999', '00000001', 'activo'),
    (3, 'chef@parrilladeluxe.com', '$2b$10$rBV2JzQxV3Gz7zNxX5YxO8VvYQ0Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5', 'Carlos', 'García', '987654321', '00000002', 'activo'),
    (3, 'mesero@sabornorteno.com', '$2b$10$rBV2JzQxV3Gz7zNxX5YxO8VvYQ0Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5', 'María', 'López', '987654322', '00000003', 'activo'),
    (2, 'cliente1@test.com', '$2b$10$rBV2JzQxV3Gz7zNxX5YxO8VvYQ0Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5', 'Juan', 'Pérez', '912345678', '00000004', 'activo'),
    (2, 'cliente2@test.com', '$2b$10$rBV2JzQxV3Gz7zNxX5YxO8VvYQ0Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5', 'Ana', 'Ramírez', '912345679', '00000005', 'activo')
ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- 8. DATOS DE PRUEBA - PERFILES
-- =====================================================

-- Perfil cliente
INSERT INTO perfiles_clientes (usuario_id, fecha_nacimiento, puntos_lealtad, canal_preferido) VALUES
    (4, '1990-05-15', 150, 'whatsapp'),
    (5, '1985-08-22', 50, 'email')
ON CONFLICT (usuario_id) DO NOTHING;

-- Perfiles staff
INSERT INTO perfiles_staff (usuario_id, especialidad, fecha_contratacion) VALUES
    (2, 'Cocinero', '2023-01-15'),
    (3, 'Mesero', '2024-03-01')
ON CONFLICT (usuario_id) DO NOTHING;

-- =====================================================
-- 9. DATOS DE PRUEBA - RESTAURANTES
-- =====================================================

INSERT INTO restaurantes (nombre, direccion, telefono, cadena_id) VALUES
    ('Parrillas Deluxe - Centro', 'Av. Principal 123, Lima', '012345678', 2),
    ('Parrillas Deluxe - Norte', 'Av. Norte 456, Lima', '012345679', 2),
    ('Sabor Norteño - Centro', 'Jr. Centro 789, Lima', '023456780', 3),
    ('Fast Food - Mall', 'Centro Comercial Plaza, Lima', '034567891', 4)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 10. DATOS DE PRUEBA - HORARIOS
-- =====================================================

INSERT INTO horarios_restaurante (restaurante_id, dia_semana, hora_apertura, hora_cierre) VALUES
    (1, 0, '12:00', '22:00'), -- Domingo
    (1, 1, '11:00', '22:00'),
    (1, 2, '11:00', '22:00'),
    (1, 3, '11:00', '22:00'),
    (1, 4, '11:00', '23:00'),
    (1, 5, '11:00', '23:00'),
    (1, 6, '12:00', '23:00'), -- Sábado
    (2, 0, '12:00', '21:00'),
    (2, 1, '10:00', '21:00'),
    (2, 2, '10:00', '21:00'),
    (2, 3, '10:00', '21:00'),
    (2, 4, '10:00', '22:00'),
    (2, 5, '10:00', '22:00'),
    (2, 6, '11:00', '22:00')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 11. DATOS DE PRUEBA - MESAS
-- =====================================================

INSERT INTO mesas (restaurante_id, capacidad, estado) VALUES
    (1, 2, 'disponible'),
    (1, 4, 'disponible'),
    (1, 6, 'disponible'),
    (1, 8, 'disponible'),
    (2, 2, 'disponible'),
    (2, 4, 'disponible'),
    (2, 6, 'ocupada'),
    (3, 2, 'disponible'),
    (3, 4, 'disponible'),
    (3, 4, 'disponible'),
    (4, 2, 'disponible'),
    (4, 4, 'disponible'),
    (4, 6, 'disponible')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 12. DATOS DE PRUEBA - RESERVAS
-- =====================================================

INSERT INTO reservas (restaurante_id, mesa_id, usuario_id, fecha, personas, estado, hora_inicio, hora_final, token_reserva) VALUES
    (1, 1, 4, '2026-03-01', 2, 'pendiente', '2026-03-01 19:00:00+00', '2026-03-01 21:00:00+00', 'abc123def456'),
    (1, 2, 5, '2026-03-02', 4, 'confirmada', '2026-03-02 20:00:00+00', '2026-03-02 22:00:00+00', 'def456ghi789'),
    (2, 5, 4, '2026-03-05', 2, 'completada', '2026-03-05 12:30:00+00', '2026-03-05 14:30:00+00', 'ghi789jkl012'),
    (3, 8, NULL, '2026-03-10', 4, 'pendiente', '2026-03-10 13:00:00+00', '2026-03-10 15:00:00+00', 'jkl012mno345')  -- Reserva de invitado
ON CONFLICT (token_reserva) DO NOTHING;

-- =====================================================
-- 13. DATOS DE PRUEBA - INVITADOS
-- =====================================================

INSERT INTO datos_invitados (reserva_id, nombre_invitado, email_invitado, telefono_invitado) VALUES
    (4, 'Pedro Gómez', 'pedro@test.com', '999888777')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 14. DATOS DE PRUEBA - MOVIMIENTOS PUNTOS
-- =====================================================

INSERT INTO movimientos_puntos (usuario_id, tipo, puntos, descripcion, reserva_id) VALUES
    (4, 'acreditacion', 20, 'Reserva completada - 2 personas', 3),
    (4, 'acreditacion', 10, 'Reserva completada - 1 persona', NULL),
    (5, 'acreditacion', 40, 'Reserva completada - 4 personas', NULL)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 15. ASIGNAR SUPERADMIN
-- =====================================================

INSERT INTO system_admins (usuario_id, email, activo) VALUES
    (1, 'admin@super.com', true)
ON CONFLICT (usuario_id) DO NOTHING;

-- =====================================================
-- 16. VERIFICACIÓN
-- =====================================================

SELECT '✓ Roles creados: ' || COUNT(*) FROMSELECT '✓ Cad roles;
enas creadas: ' || COUNT(*) FROM cadenas;
SELECT '✓ Usuarios creados: ' || COUNT(*) FROM usuarios;
SELECT '✓ Restaurantes creados: ' || COUNT(*) FROM restaurantes;
SELECT '✓ Mesas creadas: ' || COUNT(*) FROM mesas;
SELECT '✓ Reservas creadas: ' || COUNT(*) FROM reservas;
SELECT '✓ Superadmins: ' || COUNT(*) FROM system_admins;
