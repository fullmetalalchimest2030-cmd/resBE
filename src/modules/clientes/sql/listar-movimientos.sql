-- List point movements
SELECT * FROM movimientos_puntos
WHERE usuario_id = $1
ORDER BY creado_at DESC