-- Create client address
INSERT INTO direcciones_cliente
(usuario_id, etiqueta, direccion_completa, coordenadas_latitud, coordenadas_longitud)
VALUES ($1, $2, $3, $4, $5)
RETURNING *