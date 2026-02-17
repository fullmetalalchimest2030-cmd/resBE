/**
 * Clientes Entity - Representación de las entidades del dominio clientes
 * Define la estructura y propiedades del perfil, direcciones, puntos y tags
 */

class PerfilCliente {
  constructor(data) {
    this.usuarioId = data.usuario_id;
    this.fechaNacimiento = data.fecha_nacimiento;
    this.alergias = data.preferencias_alergicas;
    this.canalPreferido = data.canal_preferido;
    this.puntosLealtad = data.puntos_lealtad || 0;
    this.creadoAt = data.creado_at;
    this.actualizadoAt = data.actualizado_at;
  }

  tieneAlergias() {
    return this.alergias && this.alergias.length > 0;
  }

  getPuntos() {
    return this.puntosLealtad || 0;
  }

  toJSON() {
    return {
      usuarioId: this.usuarioId,
      fechaNacimiento: this.fechaNacimiento,
      alergias: this.alergias,
      canalPreferido: this.canalPreferido,
      puntosLealtad: this.puntosLealtad
    };
  }
}

class DireccionCliente {
  constructor(data) {
    this.id = data.id;
    this.usuarioId = data.usuario_id;
    this.etiqueta = data.etiqueta;
    this.direccionCompleta = data.direccion_completa;
    this.latitud = data.coordenadas_latitud;
    this.longitud = data.coordenadas_longitud;
    this.esPrincipal = data.es_principal || false;
    this.creadoAt = data.creado_at;
  }

  isPrincipal() {
    return this.esPrincipal === true;
  }

  tieneCoordenadas() {
    return this.latitud && this.longitud;
  }

  toJSON() {
    return {
      id: this.id,
      etiqueta: this.etiqueta,
      direccionCompleta: this.direccionCompleta,
      latitud: this.latitud,
      longitud: this.longitud,
      esPrincipal: this.esPrincipal
    };
  }
}

class MovimientoPunto {
  constructor(data) {
    this.id = data.id;
    this.usuarioId = data.usuario_id;
    this.tipo = data.tipo; // 'acreditacion' o 'redencion'
    this.puntos = data.puntos;
    this.descripcion = data.descripcion;
    this.reservaId = data.reserva_id;
    this.creadoAt = data.creado_at;
  }

  isAcreditacion() {
    return this.tipo === "acreditacion";
  }

  isRedencion() {
    return this.tipo === "redencion";
  }

  toJSON() {
    return {
      id: this.id,
      tipo: this.tipo,
      puntos: this.puntos,
      descripcion: this.descripcion,
      reservaId: this.reservaId,
      creadoAt: this.creadoAt
    };
  }
}

class TagCliente {
  constructor(data) {
    this.usuarioId = data.usuario_id;
    this.tag = data.tag;
  }

  toJSON() {
    return {
      tag: this.tag
    };
  }
}

module.exports = {
  PerfilCliente,
  DireccionCliente,
  MovimientoPunto,
  TagCliente
};
