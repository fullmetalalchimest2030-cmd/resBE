/**
 * Cadenas Policy - Permisos del Super Admin
 * El superadmin solo puede:
 * - Crear/eliminar cadenas
 * - Asignar el primer admin de una cadena
 * 
 * Versión optimizada usando tabla system_admins separada
 */

const { esSuperAdmin } = require("./cadenas.helpers");

class CadenasPolicy {
  /**
   * Verificar si el usuario es superadmin
   * @param {number} userId - ID del usuario
   */
  static async puedeCrearCadena(userId) {
    if (!userId) {
      return { valido: false, error: "Usuario no autenticado" };
    }

    const isSuper = await esSuperAdmin(userId);
    if (!isSuper) {
      return { valido: false, error: "Solo el superadmin puede crear cadenas" };
    }

    return { valido: true };
  }

  /**
   * Verificar si puede eliminar una cadena
   */
  static async puedeEliminarCadena(userId, cadenaId) {
    if (!userId) {
      return { valido: false, error: "Usuario no autenticado" };
    }

    const isSuper = await esSuperAdmin(userId);
    if (!isSuper) {
      return { valido: false, error: "Solo el superadmin puede eliminar cadenas" };
    }

    // No permitir eliminar la cadena del sistema (id = 1)
    if (cadenaId === 1) {
      return { valido: false, error: "No se puede eliminar la cadena del sistema" };
    }

    return { valido: true };
  }

  /**
   * Verificar si puede asignar un admin a una cadena
   */
  static async puedeAsignarAdminCadena(userId) {
    if (!userId) {
      return { valido: false, error: "Usuario no autenticado" };
    }

    const isSuper = await esSuperAdmin(userId);
    if (!isSuper) {
      return { valido: false, error: "Solo el superadmin puede asignar admins de cadena" };
    }

    return { valido: true };
  }

  /**
   * Verificar si puede listar cadenas
   */
  static async puedeListarCadenas(userId) {
    if (!userId) {
      return { valido: false, error: "Usuario no autenticado" };
    }

    const isSuper = await esSuperAdmin(userId);
    if (!isSuper) {
      return { valido: false, error: "Solo el superadmin puede listar cadenas" };
    }

    return { valido: true };
  }

  /**
   * Validar datos para crear cadena
   */
  static validarCreacion(data) {
    const { nombre, ruc, email_contacto } = data;
    const errores = [];

    if (!nombre) errores.push("Nombre de cadena es requerido");
    if (nombre && nombre.length < 3) errores.push("Nombre debe tener al menos 3 caracteres");
    if (nombre && nombre.length > 100) errores.push("Nombre muy largo (máx 100)");

    if (ruc && ruc.length < 8) errores.push("RUC inválido");

    if (email_contacto && !this.esEmailValido(email_contacto)) {
      errores.push("Email de contacto inválido");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar email
   */
  static esEmailValido(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  /**
   * Verificar que un usuario puede ser admin de una cadena
   */
  static async puedeSerAdminDeCadena(usuarioId, cadenaId) {
    // Verificar que el usuario existe
    const pool = require("../../config/db");
    const { rows } = await pool.query(
      "SELECT id, email, cadena_id FROM usuarios WHERE id = $1",
      [usuarioId]
    );

    if (rows.length === 0) {
      return { valido: false, error: "Usuario no encontrado" };
    }

    const usuario = rows[0];

    // Verificar que no sea superadmin
    const isSuper = await esSuperAdmin(usuarioId);
    if (isSuper) {
      return { valido: false, error: "El usuario ya es superadmin" };
    }

    // Verificar que no sea admin de otra cadena
    if (usuario.cadena_id && usuario.cadena_id !== cadenaId) {
      return { valido: false, error: "El usuario ya es admin de otra cadena" };
    }

    return { valido: true };
  }
}

module.exports = CadenasPolicy;
