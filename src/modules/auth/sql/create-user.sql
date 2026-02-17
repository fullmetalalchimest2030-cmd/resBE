-- Create new user
INSERT INTO usuarios (email, password_hash, nombre, apellido, telefono, dni, rol_id)
VALUES ($1, $2, $3, $4, $5, $6, (SELECT id FROM roles WHERE nombre = 'Cliente'))
RETURNING id, email, nombre, apellido, telefono, dni, rol_id, estado, creado_at