-- =====================================================
-- ALTER TABLES - Agregar afiliación de usuarios a cadenas
-- Ejecuta este script si ya tienes la base de datos creada
-- =====================================================

-- 1. Agregar cadena_id a restaurantes (si no existe)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'restaurantes' AND column_name = 'cadena_id'
    ) THEN
        ALTER TABLE restaurantes ADD COLUMN cadena_id INT REFERENCES cadenas(id);
    END IF;
END $$;

-- 2. Agregar columnas de afiliación a usuarios
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'usuarios' AND column_name = 'cadena_id'
    ) THEN
        ALTER TABLE usuarios ADD COLUMN cadena_id INT REFERENCES cadenas(id);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'usuarios' AND column_name = 'restaurante_id'
    ) THEN
        ALTER TABLE usuarios ADD COLUMN restaurante_id INT REFERENCES restaurantes(id);
    END IF;
END $$;

-- 3. Crear índices (si no existen)
CREATE INDEX IF NOT EXISTS idx_usuarios_cadena ON usuarios(cadena_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_restaurante ON usuarios(restaurante_id);
CREATE INDEX IF NOT EXISTS idx_restaurantes_cadena ON restaurantes(cadena_id);

-- 4. Actualizar restaurantes existentes con cadena_id si es necesario
UPDATE restaurantes SET cadena_id = 1 WHERE cadena_id IS NULL;

-- 5. Hacer cadena_id obligatorio en restaurantes
ALTER TABLE restaurantes ALTER COLUMN cadena_id SET NOT NULL;

-- =====================================================
-- VERIFICACIÓN
-- =====================================================
SELECT 'Columnas agregadas correctamente' AS resultado;

-- Verificar estructura de usuarios
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'usuarios' 
AND column_name IN ('cadena_id', 'restaurante_id');

-- Verificar estructura de restaurantes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'restaurantes' 
AND column_name = 'cadena_id';
