const pool = require("../../config/db");

exports.crearRestaurante = async (user, data) => {
  const {
    nombre,
    direccion,
    telefono,
    email,
    cadena_id,
    capacidad_maxima = 20,
    hora_apertura = "11:00",
    hora_cierre = "22:00"
  } = data;

  // Verificar que la cadena exista
  const cadenaCheck = await pool.query(
    "SELECT id FROM cadenas WHERE id = $1 AND estado = 'activa'",
    [cadena_id]
  );
  
  if (cadenaCheck.rows.length === 0) {
    const error = new Error("La cadena no existe o está inactiva");
    error.status = 404;
    throw error;
  }

  // Crear restaurante
  const result = await pool.query(
    `INSERT INTO restaurantes (cadena_id, nombre, direccion, telefono, email, capacidad_maxima, hora_apertura, hora_cierre, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'activo')
     RETURNING *`,
    [cadena_id, nombre, direccion, telefono, email, capacidad_maxima, hora_apertura, hora_cierre]
  );

  return result.rows[0];
};

exports.listarRestaurantes = async (filtros = {}) => {
  let query = "SELECT r.*, c.nombre as nombre_cadena FROM restaurantes r JOIN cadenas c ON r.cadena_id = c.id WHERE r.estado = 'activo'";
  const params = [];

  if (filtros.cadenaId) {
    params.push(filtros.cadenaId);
    query += ` AND r.cadena_id = $${params.length}`;
  }

  query += " ORDER BY r.nombre";

  const result = await pool.query(query, params);
  return result.rows;
};

exports.obtenerRestaurante = async (id) => {
  const result = await pool.query(
    "SELECT r.*, c.nombre as nombre_cadena FROM restaurantes r JOIN cadenas c ON r.cadena_id = c.id WHERE r.id = $1",
    [id]
  );

  if (result.rows.length === 0) {
    const error = new Error("Restaurante no encontrado");
    error.status = 404;
    throw error;
  }

  return result.rows[0];
};

exports.actualizarRestaurante = async (user, id, data) => {
  // Verificar restaurante existe
  const existente = await pool.query(
    "SELECT * FROM restaurantes WHERE id = $1",
    [id]
  );

  if (existente.rows.length === 0) {
    const error = new Error("Restaurante no encontrado");
    error.status = 404;
    throw error;
  }

  const {
    nombre,
    direccion,
    telefono,
    email,
    capacidad_maxima,
    hora_apertura,
    hora_cierre,
    estado
  } = data;

  const result = await pool.query(
    `UPDATE restaurantes 
     SET nombre = COALESCE($1, nombre),
         direccion = COALESCE($2, direccion),
         telefono = COALESCE($3, telefono),
         email = COALESCE($4, email),
         capacidad_maxima = COALESCE($5, capacidad_maxima),
         hora_apertura = COALESCE($6, hora_apertura),
         hora_cierre = COALESCE($7, hora_cierre),
         estado = COALESCE($8, estado)
     WHERE id = $9
     RETURNING *`,
    [nombre, direccion, telefono, email, capacidad_maxima, hora_apertura, hora_cierre, estado, id]
  );

  return result.rows[0];
};

exports.eliminarRestaurante = async (user, id) => {
  // Verificar restaurante existe
  const existente = await pool.query(
    "SELECT * FROM restaurantes WHERE id = $1",
    [id]
  );

  if (existente.rows.length === 0) {
    const error = new Error("Restaurante no encontrado");
    error.status = 404;
    throw error;
  }

  // Soft delete
  await pool.query(
    "UPDATE restaurantes SET estado = 'inactivo' WHERE id = $1",
    [id]
  );

  return { message: "Restaurante eliminado correctamente" };
};

exports.obtenerRestaurantesPorCadena = async (cadenaId) => {
  const result = await pool.query(
    "SELECT * FROM restaurantes WHERE cadena_id = $1 AND estado = 'activo' ORDER BY nombre",
    [cadenaId]
  );

  return result.rows;
};
