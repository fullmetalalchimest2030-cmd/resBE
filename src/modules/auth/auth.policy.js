/**
 * Auth Policy - Reglas de negocio y políticas de autenticación
 * Define validaciones y reglas de negocio específicas del dominio auth
 */

const { usuarioEstado } = require("./auth.entity");

class AuthPolicy {
  /**
   * Validar datos requeridos para registro
   */
  static validarRegistro(data) {
    const { email, password, nombre, codigo, dni } = data;
    const errores = [];

    if (!email) errores.push("Email es requerido");
    if (!password) errores.push("Password es requerido");
    if (!nombre) errores.push("Nombre es requerido");
    if (!codigo) errores.push("Código de verificación es requerido");
    if (!dni) errores.push("DNI es requerido");

    if (password && password.length < 6) {
      errores.push("Password debe tener al menos 6 caracteres");
    }

    if (email && !this.esEmailValido(email)) {
      errores.push("Email tiene formato inválido");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar datos requeridos para login
   */
  static validarLogin(data) {
    const { email, password } = data;
    const errores = [];

    if (!email) errores.push("Email es requerido");
    if (!password) errores.push("Password es requerido");

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar formato de email
   */
  static esEmailValido(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  /**
   * Validar que el usuario pueda iniciar sesión
   */
  static puedeIniciarSesion(usuario) {
    if (!usuario) {
      return { valido: false, error: "Usuario no encontrado" };
    }

    if (usuario.estado !== usuarioEstado.ACTIVO) {
      return { valido: false, error: "Usuario inactivo o suspendido" };
    }

    return { valido: true };
  }

  /**
   * Validar código de verificación
   */
  static validarCodigoVerificacion(verification, codigoIngresado) {
    if (!verification) {
      return { valido: false, error: "Código no solicitado" };
    }

    if (verification.codigo !== codigoIngresado) {
      return { valido: false, error: "Código inválido" };
    }

    if (new Date(verification.expira_at) < new Date()) {
      return { valido: false, error: "Código expirado" };
    }

    return { valido: true };
  }

  /**
   * Validar sesión
   */
  static validarSesion(sesion) {
    if (!sesion) {
      return { valida: false, error: "Sesión no encontrada" };
    }

    if (new Date(sesion.expira_at) < new Date()) {
      return { valida: false, error: "Sesión expirada" };
    }

    if (sesion.usuario_estado !== usuarioEstado.ACTIVO) {
      return { valida: false, error: "Usuario inactivo" };
    }

    return { valida: true };
  }

  /**
   * Validar refresh token
   */
  static validarRefreshToken(data) {
    const { refreshToken } = data;
    const errores = [];

    if (!refreshToken) errores.push("Refresh token requerido");

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar logout
   */
  static validarLogout(data) {
    const { refreshToken, tokenDispositivo, allDevices } = data;
    const errores = [];

    if (!refreshToken && !tokenDispositivo && !allDevices) {
      errores.push("Se requiere refreshToken, tokenDispositivo o allDevices");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar email para solicitud de código
   */
  static validarEmailParaCodigo(email, existeUsuario) {
    if (!email) {
      return { valido: false, error: "Email requerido" };
    }

    if (!this.esEmailValido(email)) {
      return { valido: false, error: "Email inválido" };
    }

    if (existeUsuario) {
      return { valido: false, error: "El email ya está registrado" };
    }

    return { valido: true };
  }
}

module.exports = AuthPolicy;
