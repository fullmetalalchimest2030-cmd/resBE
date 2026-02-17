const pool = require("../../config/db");

// PERFIL

exports.getPerfil = async (userId) => {
  console.log(userId);
  const { rows } = await pool.query(
    `SELECT * FROM perfiles_clientes WHERE usuario_id = $1`,
    [userId]
  );
  return rows[0];
};

exports.updatePerfil = async (userId, data) => {
  const { fecha_nacimiento, preferencias_alergicas, canal_preferido } = data;

  const { rows } = await pool.query(
    `UPDATE perfiles_clientes
     SET fecha_nacimiento=$1,
         preferencias_alergicas=$2,
         canal_preferido=$3
     WHERE usuario_id=$4
     RETURNING *`,
    [fecha_nacimiento, preferencias_alergicas, canal_preferido, userId]
  );

  return rows[0];
};

// DIRECCIONES

exports.listarDirecciones = async (userId) => {
  const { rows } = await pool.query(
    `SELECT * FROM direcciones_cliente WHERE usuario_id = $1`,
    [userId]
  );
  return rows;
};

exports.crearDireccion = async (userId, data) => {
  const { etiqueta, direccion_completa, coordenadas_latitud, coordenadas_longitud } = data;

  const { rows } = await pool.query(
    `INSERT INTO direcciones_cliente
     (usuario_id, etiqueta, direccion_completa, coordenadas_latitud, coordenadas_longitud)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [userId, etiqueta, direccion_completa, coordenadas_latitud, coordenadas_longitud]
  );

  return rows[0];
};

exports.clearPrincipal = (userId) =>
  pool.query(
    `UPDATE direcciones_cliente SET es_principal=false WHERE usuario_id=$1`,
    [userId]
  );

exports.marcarPrincipal = async (userId, direccionId) => {
  const { rowCount } = await pool.query(
    `UPDATE direcciones_cliente
     SET es_principal=true
     WHERE id=$1 AND usuario_id=$2`,
    [direccionId, userId]
  );

  if (!rowCount) throw new Error("Dirección no encontrada");
};

exports.eliminarDireccion = async (userId, direccionId) => {
  await pool.query(
    `DELETE FROM direcciones_cliente
     WHERE id=$1 AND usuario_id=$2`,
    [direccionId, userId]
  );
};

// PUNTOS

exports.obtenerPuntos = async (userId) => {
  const { rows } = await pool.query(
    `SELECT puntos_lealtad FROM perfiles_clientes WHERE usuario_id=$1`,
    [userId]
  );
  return rows[0];
};

exports.listarMovimientos = async (userId) => {
  const { rows } = await pool.query(
    `SELECT * FROM movimientos_puntos
     WHERE usuario_id=$1
     ORDER BY creado_at DESC`,
    [userId]
  );
  return rows;
};

// TAGS

exports.listarTags = async (userId) => {
  const { rows } = await pool.query(
    `SELECT tag FROM clientes_tags WHERE usuario_id=$1`,
    [userId]
  );
  return rows;
};

exports.agregarTag = async (userId, tag) => {
  await pool.query(
    `INSERT INTO clientes_tags(usuario_id, tag)
     VALUES ($1,$2)
     ON CONFLICT DO NOTHING`,
    [userId, tag]
  );
};

exports.eliminarTag = async (userId, tag) => {
  await pool.query(
    `DELETE FROM clientes_tags
     WHERE usuario_id=$1 AND tag=$2`,
    [userId, tag]
  );
};
