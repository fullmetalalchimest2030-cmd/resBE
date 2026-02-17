-- Find session by refresh token
SELECT s.id, s.usuario_id, s.token_dispositivo, s.expira_at, s.creado_at, s.data_temporal, u.estado as usuario_estado
FROM sesiones s
JOIN usuarios u ON s.usuario_id = u.id
WHERE s.data_temporal->>'refreshToken' = $1 AND s.expira_at > NOW()