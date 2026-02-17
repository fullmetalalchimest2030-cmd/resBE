/**
 * Auth Entity - Representación de la entidad Usuario en el dominio
 * Define la estructura y propiedades del usuario
 */

const usuarioEstado = {
  ACTIVO: "activo",
  INACTIVO: "inactivo",
  SUSPENDIDO: "suspendido"
};

const roles = {
  ADMIN: "Administrador",
  CLIENTE: "Cliente",
  EMPLEADO: "Empleado"
};

class Usuario {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.passwordHash = data.password_hash;
    this.nombre = data.nombre;
    this.apellido = data.apellido;
    this.telefono = data.telefono;
    this.dni = data.dni;
    this.rolId = data.rol_id;
    this.estado = data.estado || usuarioEstado.ACTIVO;
    this.creadoAt = data.creado_at;
    this.actualizadoAt = data.actualizado_at;
  }

  isActivo() {
    return this.estado === usuarioEstado.ACTIVO;
  }

  isAdmin() {
    return this.rolId === roles.ADMIN;
  }

  isCliente() {
    return this.rolId === roles.CLIENTE;
  }

  toJSON() {
    return {
      id: this.id,
      email: this.email,
      nombre: this.nombre,
      apellido: this.apellido,
      telefono: this.telefono,
      dni: this.dni,
      rolId: this.rolId,
      estado: this.estado
    };
  }
}

class Sesion {
  constructor(data) {
    this.id = data.id;
    this.usuarioId = data.usuario_id;
    this.tokenDispositivo = data.token_dispositivo;
    this.dataTemporal = data.data_temporal;
    this.expiraAt = data.expira_at;
    this.creadoAt = data.creado_at;
  }

  isValida() {
    return new Date(this.expiraAt) > new Date();
  }

  getAccessToken() {
    return this.dataTemporal?.accessToken;
  }

  getRefreshToken() {
    return this.dataTemporal?.refreshToken;
  }
}

class EmailVerification {
  constructor(data) {
    this.email = data.email;
    this.codigo = data.codigo;
    this.expiraAt = data.expira_at;
    this.intentos = data.intentos || 0;
  }

  isExpirado() {
    return new Date(this.expiraAt) < new Date();
  }

  isCodigoValido(codigoIngresado) {
    return this.codigo === codigoIngresado && !this.isExpirado();
  }
}

module.exports = {
  Usuario,
  Sesion,
  EmailVerification,
  usuarioEstado,
  roles
};
