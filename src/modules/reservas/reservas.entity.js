/**
 * Reservas Entity - Representación de las entidades del dominio reservas
 * Basado en el schema de base de datos proporcionado
 */

const estadoReserva = {
  PENDIENTE: "pendiente",
  CONFIRMADA: "confirmada",
  CANCELADA: "cancelada",
  COMPLETADA: "completada",
  NO_SHOW: "no_show"
};

class Reserva {
  constructor(data) {
    this.id = data.id;
    this.restauranteId = data.restaurante_id;
    this.mesaId = data.mesa_id;
    this.usuarioId = data.usuario_id;
    this.fecha = data.fecha;
    this.personas = data.personas;
    this.estado = data.estado || estadoReserva.PENDIENTE;
    this.horaInicio = data.hora_inicio;
    this.horaFinal = data.hora_final;
    this.tokenReserva = data.token_reserva;
    this.motivoCancelacion = data.motivo_cancelacion;
    this.creadoAt = data.creado_at;
  }

  isPendiente() {
    return this.estado === estadoReserva.PENDIENTE;
  }

  isConfirmada() {
    return this.estado === estadoReserva.CONFIRMADA;
  }

  isCancelada() {
    return this.estado === estadoReserva.CANCELADA;
  }

  isCompletada() {
    return this.estado === estadoReserva.COMPLETADA;
  }

  puedeCancelar() {
    // Solo puede cancelar si está pendiente o confirmada
    return this.isPendiente() || this.isConfirmada();
  }

  puedeModificar() {
    // Solo puede modificar si está pendiente
    return this.isPendiente();
  }

  toJSON() {
    return {
      id: this.id,
      restauranteId: this.restauranteId,
      mesaId: this.mesaId,
      usuarioId: this.usuarioId,
      fecha: this.fecha,
      personas: this.personas,
      estado: this.estado,
      horaInicio: this.horaInicio,
      horaFinal: this.horaFinal,
      tokenReserva: this.tokenReserva,
      motivoCancelacion: this.motivoCancelacion,
      creadoAt: this.creadoAt
    };
  }
}

class Mesa {
  constructor(data) {
    this.id = data.id;
    this.restauranteId = data.restaurante_id;
    this.capacidad = data.capacidad;
    this.estado = data.estado; // 'disponible', 'ocupada', 'mantenimiento'
  }

  isDisponible() {
    return this.estado === "disponible";
  }

  tieneCapacidad(personas) {
    return this.capacidad >= personas;
  }
}

class Restaurante {
  constructor(data) {
    this.id = data.id;
    this.nombre = data.nombre;
    this.direccion = data.direccion;
    this.telefono = data.telefono;
    this.creadoAt = data.creado_at;
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      direccion: this.direccion,
      telefono: this.telefono
    };
  }
}

class HorarioRestaurante {
  constructor(data) {
    this.id = data.id;
    this.restauranteId = data.restaurante_id;
    this.diaSemana = data.dia_semana; // 0 = domingo, 6 = sábado
    this.horaApertura = data.hora_apertura;
    this.horaCierre = data.hora_cierre;
  }

  isAbierto(hora) {
    return hora >= this.horaApertura && hora <= this.horaCierre;
  }
}

module.exports = {
  Reserva,
  Mesa,
  Restaurante,
  HorarioRestaurante,
  estadoReserva
};
