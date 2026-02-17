-- Create new reservation
INSERT INTO reservas 
(restaurante_id, mesa_id, usuario_id, fecha, personas, hora_inicio, hora_final, token_reserva, estado)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pendiente')
RETURNING *