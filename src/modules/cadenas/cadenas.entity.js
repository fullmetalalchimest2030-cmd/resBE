/**
 * Cadenas Entity - Entidades para gestión de cadenas de restaurantes
 */

class Cadena {
  constructor(data) {
    this.id = data.id;
    this.nombre = data.nombre;
    this.razonSocial = data.razon_social;
    this.ruc = data.ruc;
    this.emailContacto = data.email_contacto;
    this.telefono = data.telefono;
    this.logoUrl = data.logo_url;
    this.estaActiva = data.esta_activa;
    this.configuraciones = data.configuraciones;
    this.creadoAt = data.creado_at;
    this.actualizadoAt = data.actualizado_at;
  }

  isActiva() {
    return this.estaActiva === true;
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      razonSocial: this.razonSocial,
      ruc: this.ruc,
      emailContacto: this.emailContacto,
      telefono: this.telefono,
      logoUrl: this.logoUrl,
      estaActiva: this.estaActiva,
      configuraciones: this.configuraciones
    };
  }
}

module.exports = {
  Cadena
};
