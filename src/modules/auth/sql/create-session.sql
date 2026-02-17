-- Create session
INSERT INTO sesiones (usuario_id, token_dispositivo, expira_at, data_temporal)
VALUES ($1, $2, $3, $4)
RETURNING id, usuario_id, token_dispositivo, expira_at, creado_at, data_temporal