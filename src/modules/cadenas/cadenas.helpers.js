/**
 * Cadenas Helpers - Funciones helper para gestión de cadenas
 * Versión optimizada sin campo is_superadmin en usuarios
 */

const pool = require("../../config/db");

/**
 * Verifica si el usuario es superadmin consultando system_admins
 * @param {number} userId - ID del usuario
 * @returns {Promise<boolean>} true si es superadmin
 */
const esSuperAdmin = async (userId) => {
  const { rows } = await pool.query(
    "SELECT id FROM system_admins WHERE usuario_id = $1 AND activo = true",
    [userId]
  );
  return rows.length > 0;
};

/**
 * Verifica si el usuario es admin de una cadena específica
 * @param {number} userId - ID del usuario
 * @param {number} cadenaId - ID de la cadena
 * @returns {Promise<boolean>}
 */
const esAdminDeCadena = async (userId, cadenaId) => {
  if (await esSuperAdmin(userId)) return true;
  
  const { rows } = await pool.query(
    "SELECT id FROM usuarios WHERE id = $1 AND cadena_id = $2",
    [userId, cadenaId]
  );
  return rows.length > 0;
};

/**
 * Obtiene la cadena a la que pertenece el usuario
 * @param {number} userId - ID del usuario
 * @returns {Promise<number|null>}
 */
const getCadenaIdDelUsuario = async (userId) => {
  if (await esSuperAdmin(userId)) return null;
  
  const { rows } = await pool.query(
    "SELECT cadena_id FROM usuarios WHERE id = $1",
    [userId]
  );
  return rows[0]?.cadena_id || null;
};

module.exports = {
  esSuperAdmin,
  esAdminDeCadena,
  getCadenaIdDelUsuario
};
