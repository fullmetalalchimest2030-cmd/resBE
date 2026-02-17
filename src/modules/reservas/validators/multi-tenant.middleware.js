/**
 * Multi-Tenant Middleware - Control de acceso por cadena
 * Versión optimizada usando tabla system_admins separada
 */

const pool = require("../../../config/db");

/**
 * Verifica si el usuario es superadmin consultando la tabla system_admins
 * @param {number} userId - ID del usuario
 * @returns {boolean} true si es superadmin
 */
const esSuperAdmin = async (userId) => {
  const { rows } = await pool.query(
    "SELECT id FROM system_admins WHERE usuario_id = $1 AND activo = true",
    [userId]
  );
  return rows.length > 0;
};

/**
 * Middleware: Verifica acceso por cadena
 * - Superadmin (en system_admins): ve todo
 * - Admin de cadena (cadena_id): solo ve su cadena
 * - Usuario normal: solo ve sus propios datos
 */
exports.requireChainAccess = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: "No autorizado" });
    }

    // Verificar si es superadmin
    const isSuperAdminUser = await esSuperAdmin(userId);
    
    if (isSuperAdminUser) {
      req.cadenaId = null; // null = todas las cadenas
      req.isSuperAdmin = true;
    } else {
      req.cadenaId = req.user?.cadena_id || null;
      req.isSuperAdmin = false;
    }
    
    next();
  } catch (err) {
    console.error("Error en requireChainAccess:", err);
    return res.status(500).json({ error: "Error de validación" });
  }
};

/**
 * Filtra restaurantes por cadena (para dropdowns)
 */
exports.filtrarPorCadena = async (cadenaId) => {
  if (!cadenaId) {
    return ""; // Superadmin ve todos
  }
  return `AND r.cadena_id = ${cadenaId}`;
};

/**
 * Verifica que el restaurante pertenece a la cadena del usuario
 */
exports.verificarRestauranteEnCadena = async (restauranteId, cadenaId, isSuperAdmin) => {
  if (isSuperAdmin === true) return true;

  if (!cadenaId) return false;

  const { rows } = await pool.query(
    "SELECT id FROM restaurantes WHERE id = $1 AND cadena_id = $2",
    [restauranteId, cadenaId]
  );
  return rows.length > 0;
};

/**
 * Función helper exportable para verificar superadmin
 */
exports.esSuperAdmin = esSuperAdmin;
