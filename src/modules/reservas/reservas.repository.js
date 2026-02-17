const pool = require("../../config/db");
const crypto = require("crypto");

// Puntos ganados por persona en una reserva completada
const PUNTOS_POR_PERSONA = 10;

// Generar token único para reserva
const generarToken = () => crypto.randomBytes(32).toString("hex");

// === RESERVAS ===

exports.getReservaById = async (id) => {
  const { rows } = await pool.query(
    "SELECT * FROM reservas WHERE id = $1",
    [id]
  );
  return rows[0];
};

exports.getReservaByToken = async (token) => {
  const { rows } = await pool.query(
    "SELECT * FROM reservas WHERE token_reserva = $1",
    [token]
  );
  return rows[0];
};

exports.crearReserva = async (data) => {
  const token = generarToken();
  const { rows } = await pool.query(
    `INSERT INTO reservas 
     (restaurante_id, mesa_id, usuario_id, fecha, personas, hora_inicio, hora_final, token_reserva, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pendiente')
     RETURNING *`,
    [
      data.restauranteId,
      data.mesaId,
      data.usuarioId,
      data.fecha,
      data.personas,
      data.horaInicio,
      data.horaFin,
      token
    ]
  );
  return rows[0];
};

exports.actualizarReserva = async (id, data) => {
  const { fecha, personas, hora_inicio, hora_final } = data;
  
  const { rows } = await pool.query(
    `UPDATE reservas 
     SET fecha = COALESCE($1, fecha),
         personas = COALESCE($2, personas),
         hora_inicio = COALESCE($3, hora_inicio),
         hora_final = COALESCE($4, hora_final)
     WHERE id = $5
     RETURNING *`,
    [fecha, personas, hora_inicio, hora_final, id]
  );
  return rows[0];
};

exports.cambiarEstadoReserva = async (id, estado, motivo = null) => {
  const { rows } = await pool.query(
    `UPDATE reservas 
     SET estado = $1, 
         motivo_cancelacion = COALESCE($2, motivo_cancelacion)
     WHERE id = $3
     RETURNING *`,
    [estado, motivo, id]
  );
  return rows[0];
};

exports.listarReservasUsuario = async (userId, filtros = {}) => {
  let query = "SELECT * FROM reservas WHERE usuario_id = $1";
  const params = [userId];

  if (filtros.estado) {
    query += " AND estado = $2";
    params.push(filtros.estado);
  }

  if (filtros.fechaDesde) {
    query += ` AND fecha >= $${params.length + 1}`;
    params.push(filtros.fechaDesde);
  }

  if (filtros.fechaHasta) {
    query += ` AND fecha <= $${params.length + 1}`;
    params.push(filtros.fechaHasta);
  }

  query += " ORDER BY fecha DESC, hora_inicio DESC";

  const { rows } = await pool.query(query, params);
  return rows;
};

exports.listarTodasReservas = async (filtros = {}, cadenaId = null) => {
  let query = "SELECT r.*, u.nombre as nombre_usuario, u.email as email_usuario FROM reservas r LEFT JOIN usuarios u ON r.usuario_id = u.id JOIN restaurantes rest ON r.restaurante_id = rest.id WHERE 1=1";
  const params = [];

  // Filtrar por cadena (multi-tenant)
  if (cadenaId) {
    params.push(cadenaId);
    query += ` AND rest.cadena_id = ${params.length}`;
  }

  if (filtros.estado) {
    params.push(filtros.estado);
    query += ` AND r.estado = ${params.length}`;
  }

  if (filtros.fecha) {
    params.push(filtros.fecha);
    query += ` AND r.fecha = ${params.length}`;
  }

  if (filtros.restauranteId) {
    params.push(filtros.restauranteId);
    query += ` AND r.restaurante_id = ${params.length}`;
  }

  query += " ORDER BY r.fecha DESC, r.hora_inicio DESC";

  const { rows } = await pool.query(query, params);
  return rows;
};

// === PUNTOS DE LEALTAD ===

/**
 * Agregar puntos de lealtad al perfil del cliente
 * Se llama cuando una reserva se marca como completada
 */
exports.agregarPuntosLealtad = async (usuarioId, personas) => {
  const puntosGanados = personas * PUNTOS_POR_PERSONA;
  
  // Actualizar puntos en el perfil del cliente
  const { rows } = await pool.query(
    `UPDATE perfiles_clientes 
     SET puntos_lealtad = puntos_lealtad + $1
     WHERE usuario_id = $2
     RETURNING puntos_lealtad`,
    [puntosGanados, usuarioId]
  );
  
  // Registrar movimiento de puntos
  await pool.query(
    `INSERT INTO movimientos_puntos 
     (usuario_id, tipo, puntos, descripcion)
     VALUES ($1, 'acreditacion', $2, $3)`,
    [usuarioId, puntosGanados, `Reserva completada - ${personas} persona(s)`]
  );
  
  return puntosGanados;
};

/**
 * Obtener puntos actuales del cliente
 */
exports.getPuntosCliente = async (usuarioId) => {
  const { rows } = await pool.query(
    "SELECT puntos_lealtad FROM perfiles_clientes WHERE usuario_id = $1",
    [usuarioId]
  );
  return rows[0]?.puntos_lealtad || 0;
};

// === MESAS ===

exports.getMesaById = async (id) => {
  const { rows } = await pool.query(
    "SELECT * FROM mesas WHERE id = $1",
    [id]
  );
  return rows[0];
};

exports.verificarDisponibilidadMesa = async (mesaId, fecha, horaInicio, horaFin) => {
  const { rows } = await pool.query(
    `SELECT COUNT(*) as count FROM reservas 
     WHERE mesa_id = $1 AND fecha = $2 
     AND estado NOT IN ('cancelada')
     AND (
       (hora_inicio <= $3 AND hora_final > $3)
       OR (hora_inicio < $4 AND hora_final >= $4)
       OR (hora_inicio >= $3 AND hora_final <= $4)
     )`,
    [mesaId, fecha, horaInicio, horaFin]
  );
  return parseInt(rows[0].count) === 0;
};

// === RESTAURANTES ===

exports.getRestauranteById = async (id) => {
  const { rows } = await pool.query(
    "SELECT * FROM restaurantes WHERE id = $1",
    [id]
  );
  return rows[0];
};

exports.listarRestaurantes = async (cadenaId = null) => {
  let query = "SELECT * FROM restaurantes";
  const params = [];
  
  if (cadenaId) {
    query += " WHERE cadena_id = $1";
    params.push(cadenaId);
  }
  
  query += " ORDER BY nombre";
  
  const { rows } = await pool.query(query, params);
  return rows;
};

// === HORARIOS ===

exports.getHorariosRestaurante = async (restauranteId) => {
  const { rows } = await pool.query(
    "SELECT * FROM horarios_restaurante WHERE restaurante_id = $1 ORDER BY dia_semana",
    [restauranteId]
  );
  return rows;
};

exports.verificarHorarioAtencion = async (restauranteId, diaSemana, hora) => {
  const { rows } = await pool.query(
    `SELECT * FROM horarios_restaurante 
     WHERE restaurante_id = $1 AND dia_semana = $2 
     AND hora_apertura <= $3 AND hora_cierre >= $3`,
    [restauranteId, diaSemana, hora]
  );
  return rows.length > 0;
};
