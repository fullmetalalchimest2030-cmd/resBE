-- Find reservation by token
SELECT r.*, rest.nombre as nombre_restaurante, rest.cadena_id
FROM reservas r
JOIN restaurantes rest ON r.restaurante_id = rest.id
WHERE r.token_reserva = $1