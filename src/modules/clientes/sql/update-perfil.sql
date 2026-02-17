-- Update client profile
UPDATE perfiles_clientes
SET fecha_nacimiento = $1,
    preferencias_alergicas = $2,
    canal_preferido = $3
WHERE usuario_id = $4
RETURNING *