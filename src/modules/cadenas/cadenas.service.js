const pool = require("../../config/db");
const CadenasPolicy = require("./cadenas.policy");

// === OPERACIONES SOLO SUPERADMIN ===

/**
 * Listar todas las cadenas
 * Solo el superadmin puede ver todas
 */
exports.listarCadenas = async (userId) => {
  const permiso = await CadenasPolicy.puedeListarCadenas(userId);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  const { rows } = await pool.query(
    "SELECT id, nombre, razon_social, ruc, email_contacto, telefono, esta_activa, creado_at FROM cadenas ORDER BY nombre"
  );

  return rows;
};

/**
 * Crear una nueva cadena
 * Solo el superadmin puede crear
 */
exports.crearCadena = async (userId, data) => {
  const permiso = await CadenasPolicy.puedeCrearCadena(userId);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  const validacion = CadenasPolicy.validarCreacion(data);
  if (!validacion.valido) {
    throw { status: 400, message: validacion.errores.join(", ") };
  }

  const { rows } = await pool.query(
    `INSERT INTO cadenas (nombre, razon_social, ruc, email_contacto, telefono)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nombre, razon_social, ruc, email_contacto, telefono, esta_activa`,
    [data.nombre, data.razon_social, data.ruc, data.email_contacto, data.telefono]
  );

  return rows[0];
};

/**
 * Eliminar (soft delete) una cadena
 * Solo el superadmin puede eliminar
 */
exports.eliminarCadena = async (userId, cadenaId) => {
  const permiso = await CadenasPolicy.puedeEliminarCadena(userId, cadenaId);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  // Soft delete - solo marcar como inactiva
  const { rows } = await pool.query(
    `UPDATE cadenas SET esta_activa = false, actualizado_at = NOW()
     WHERE id = $1
     RETURNING id, nombre, esta_activa`,
    [cadenaId]
  );

  if (rows.length === 0) {
    throw { status: 404, message: "Cadena no encontrada" };
  }

  return rows[0];
};

/**
 * Obtener info de una cadena específica
 */
exports.obtenerCadena = async (cadenaId) => {
  const { rows } = await pool.query(
    "SELECT * FROM cadenas WHERE id = $1",
    [cadenaId]
  );

  if (rows.length === 0) {
    throw { status: 404, message: "Cadena no encontrada" };
  }

  return rows[0];
};

// === ASIGNACIÓN DE ADMIN DE CADENA ===

/**
 * Asignar el primer admin a una cadena
 */
exports.asignarAdminCadena = async (userId, cadenaId, usuarioId) => {
  // 1. Verificar permisos del superadmin
  const permiso = await CadenasPolicy.puedeAsignarAdminCadena(userId);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  // 2. Verificar que la cadena existe
  const cadena = await this.obtenerCadena(cadenaId);

  // 3. Verificar que puede ser admin
  const puedeSerAdmin = await CadenasPolicy.puedeSerAdminDeCadena(usuarioId, cadenaId);
  if (!puedeSerAdmin.valido) {
    throw { status: 400, message: puedeSerAdmin.error };
  }

  // 4. Asignar como admin de la cadena
  await pool.query(
    "UPDATE usuarios SET cadena_id = $1 WHERE id = $2",
    [cadenaId, usuarioId]
  );

  // 5. Obtener email del usuario
  const { rows } = await pool.query(
    "SELECT email FROM usuarios WHERE id = $1",
    [usuarioId]
  );

  return {
    message: `Usuario ${rows[0]?.email} asignado como admin de ${cadena.nombre}`,
    cadena: cadena.nombre,
    adminEmail: rows[0]?.email
  };
};

/**
 * Remover admin de una cadena
 */
exports.removerAdminCadena = async (userId, cadenaId, usuarioId) => {
  const permiso = await CadenasPolicy.puedeAsignarAdminCadena(userId);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  // Verificar que el usuario pertenece a esta cadena
  const { rows } = await pool.query(
    "SELECT id, email, cadena_id FROM usuarios WHERE id = $1 AND cadena_id = $2",
    [usuarioId, cadenaId]
  );

  if (rows.length === 0) {
    throw { status: 404, message: "Usuario no es admin de esta cadena" };
  }

  // Remover asignación (set null)
  await pool.query(
    "UPDATE usuarios SET cadena_id = NULL WHERE id = $1",
    [usuarioId]
  );

  return {
    message: `Admin removido de la cadena`,
    usuarioId
  };
};

/**
 * Obtener admins de una cadena específica
 */
exports.obtenerAdminsDeCadena = async (cadenaId) => {
  const { rows } = await pool.query(
    "SELECT id, nombre, email, telefono FROM usuarios WHERE cadena_id = $1",
    [cadenaId]
  );

  return rows;
};

// === GESTIÓN DE SUPERADMINS ===

/**
 * Agregar un superadmin
 */
exports.agregarSuperAdmin = async (userId, nuevoUsuarioId, email) => {
  // Solo un superadmin puede agregar otro
  const permiso = await CadenasPolicy.puedeCrearCadena(userId);
  if (!permiso.valido) {
    throw { status: 403, message: "Solo el superadmin puede agregar superadmins" };
  }

  const { rows } = await pool.query(
    `INSERT INTO system_admins (usuario_id, email, activo)
     VALUES ($1, $2, true)
     ON CONFLICT (usuario_id) DO UPDATE SET activo = true
     RETURNING id`,
    [nuevoUsuarioId, email]
  );

  return { message: "Usuario agregado como superadmin" };
};

/**
 * Remover un superadmin
 */
exports.removerSuperAdmin = async (userId, usuarioId) => {
  const permiso = await CadenasPolicy.puedeCrearCadena(userId);
  if (!permiso.valido) {
    throw { status: 403, message: "Solo el superadmin puede remover superadmins" };
  }

  // No permitir removerse a sí mismo
  if (userId === usuarioId) {
    throw { status: 400, message: "No puedes removerte a ti mismo" };
  }

  await pool.query(
    "UPDATE system_admins SET activo = false WHERE usuario_id = $1",
    [usuarioId]
  );

  return { message: "Superadmin removido" };
};

/**
 * Listar superadmins
 */
exports.listarSuperAdmins = async (userId) => {
  const permiso = await CadenasPolicy.puedeListarCadenas(userId);
  if (!permiso.valido) {
    throw { status: 403, message: "Solo el superadmin puede ver esta información" };
  }

  const { rows } = await pool.query(
    `SELECT sa.id, sa.email, sa.ultimo_acceso, u.nombre 
     FROM system_admins sa
     JOIN usuarios u ON sa.usuario_id = u.id
     WHERE sa.activo = true`
  );

  return rows;
};
