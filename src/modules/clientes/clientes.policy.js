/**
 * Clientes Policy - Reglas de negocio y políticas del dominio clientes
 * Define validaciones y reglas de negocio específicas del módulo clientes
 */

class ClientesPolicy {
  /**
   * Validar datos para actualizar perfil
   */
  static validarActualizacionPerfil(data) {
    const { fecha_nacimiento, preferencias_alergicas, canal_preferido } = data;
    const errores = [];

    if (fecha_nacimiento && !this.esFechaValida(fecha_nacimiento)) {
      errores.push("Fecha de nacimiento inválida");
    }

    if (canal_preferido && !this.esCanalValido(canal_preferido)) {
      errores.push("Canal preferido inválido");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar datos para crear dirección
   */
  static validarDireccion(data) {
    const { etiqueta, direccion_completa } = data;
    const errores = [];

    if (!etiqueta) errores.push("Etiqueta es requerida");
    if (!direccion_completa) errores.push("Dirección completa es requerida");

    if (etiqueta && etiqueta.length > 50) {
      errores.push("Etiqueta demasiado larga (máx 50 caracteres)");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar coordenadas
   */
  static validarCoordenadas(latitud, longitud) {
    if (latitud && (latitud < -90 || latitud > 90)) {
      return { valido: false, error: "Latitud fuera de rango (-90 a 90)" };
    }
    if (longitud && (longitud < -180 || longitud > 180)) {
      return { valido: false, error: "Longitud fuera de rango (-180 a 180)" };
    }
    return { valido: true };
  }

  /**
   * Validar tag
   */
  static validarTag(tag) {
    if (!tag) {
      return { valido: false, error: "Tag es requerido" };
    }

    if (typeof tag !== "string") {
      return { valido: false, error: "Tag debe ser texto" };
    }

    const tagLimpio = tag.trim().toLowerCase();

    if (tagLimpio.length < 2 || tagLimpio.length > 30) {
      return { valido: false, error: "Tag debe tener entre 2 y 30 caracteres" };
    }

    if (!/^[a-z0-9-]+$/.test(tagLimpio)) {
      return { valido: false, error: "Tag solo puede contener letras, números y guiones" };
    }

    return { valido: true, tag: tagLimpio };
  }

  /**
   * Validar que el usuario puede modificar una dirección
   */
  static puedeModificarDireccion(direccion, userId) {
    if (!direccion) {
      return { valido: false, error: "Dirección no encontrada" };
    }

    if (direccion.usuario_id !== userId) {
      return { valido: false, error: "No tienes permiso para modificar esta dirección" };
    }

    return { valido: true };
  }

  /**
   * Validar puntos para redención
   */
  static puedeRedimirPuntos(puntosActuales, puntosARedimir) {
    if (puntosARedimir <= 0) {
      return { valido: false, error: "Puntos a redimir deben ser mayores a 0" };
    }

    if (puntosARedimir > puntosActuales) {
      return { valido: false, error: "Puntos insuficientes" };
    }

    return { valido: true };
  }

  // === HELPERS ===

  static esFechaValida(fecha) {
    const date = new Date(fecha);
    return date instanceof Date && !isNaN(date);
  }

  static esCanalValido(canal) {
    const canalesValidos = ["email", "sms", "whatsapp", "push"];
    return canalesValidos.includes(canal);
  }
}

module.exports = ClientesPolicy;
