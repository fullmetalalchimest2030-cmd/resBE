/**
 * Reservas Policy - Reglas de negocio y políticas del dominio reservas
 * Define validaciones y reglas de negocio específicas del módulo reservas
 */

const { estadoReserva } = require("./reservas.entity");

class ReservasPolicy {
  /**
   * Validar datos para crear reserva
   */
  static validarCreacion(data) {
    const { restauranteId, mesaId, fecha, personas, horaInicio, horaFinal } = data;
    const errores = [];

    if (!restauranteId) errores.push("Restaurante es requerido");
    if (!fecha) errores.push("Fecha es requerida");
    if (!personas || personas < 1) errores.push("Número de personas debe ser al menos 1");
    if (!horaInicio) errores.push("Hora de inicio es requerida");
    if (!horaFinal) errores.push("Hora final es requerida");

    if (fecha && !this.esFechaValida(fecha)) {
      errores.push("Fecha inválida o pasada");
    }

    if (horaInicio && horaFinal && horaInicio >= horaFinal) {
      errores.push("Hora final debe ser mayor a hora de inicio");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar datos para modificar reserva
   */
  static validarModificacion(data) {
    const { fecha, personas, hora_inicio, hora_final } = data;
    const errores = [];

    if (fecha && !this.esFechaValida(fecha)) {
      errores.push("Fecha inválida o pasada");
    }

    if (personas && personas < 1) {
      errores.push("Número de personas debe ser al menos 1");
    }

    if (hora_inicio && hora_final && hora_inicio >= hora_final) {
      errores.push("Hora final debe ser mayor a hora de inicio");
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar cambio de estado
   */
  static validarCambioEstado(estadoActual, nuevoEstado) {
    const errores = [];

    const estadosValidos = Object.values(estadoReserva);
    if (!estadosValidos.includes(nuevoEstado)) {
      errores.push(`Estado inválido. Estados válidos: ${estadosValidos.join(", ")}`);
    }

    // Reglas de transición de estado
    const transicionesPermitidas = {
      [estadoReserva.PENDIENTE]: [estadoReserva.CONFIRMADA, estadoReserva.CANCELADA],
      [estadoReserva.CONFIRMADA]: [estadoReserva.COMPLETADA, estadoReserva.CANCELADA, estadoReserva.NO_SHOW],
      [estadoReserva.CANCELADA]: [],
      [estadoReserva.COMPLETADA]: [],
      [estadoReserva.NO_SHOW]: []
    };

    const permitidas = transicionesPermitidas[estadoActual] || [];
    if (!permitidas.includes(nuevoEstado)) {
      errores.push(`No se puede cambiar de ${estadoActual} a ${nuevoEstado}`);
    }

    return {
      valido: errores.length === 0,
      errores
    };
  }

  /**
   * Validar que la reserva puede ser cancelada
   */
  static puedeCancelar(reserva) {
    if (!reserva) {
      return { valido: false, error: "Reserva no encontrada" };
    }

    if (reserva.estado === estadoReserva.CANCELADA) {
      return { valido: false, error: "La reserva ya está cancelada" };
    }

    if (reserva.estado === estadoReserva.COMPLETADA) {
      return { valido: false, error: "No se puede cancelar una reserva completada" };
    }

    if (reserva.estado === estadoReserva.NO_SHOW) {
      return { valido: false, error: "No se puede cancelar una reserva no-show" };
    }

    // Verificar tiempo mínimo para cancelar (ej: 2 horas antes)
    const fechaReserva = new Date(`${reserva.fecha}T${reserva.hora_inicio}`);
    const ahora = new Date();
    const horasRestantes = (fechaReserva - ahora) / (1000 * 60 * 60);

    if (horasRestantes < 2) {
      return { valido: false, error: "Debe cancelar al menos 2 horas antes" };
    }

    return { valido: true };
  }

  /**
   * Validar que el usuario puede ver la reserva
   */
  static puedeVerReserva(reserva, userId, isAdmin) {
    if (!reserva) {
      return { valido: false, error: "Reserva no encontrada" };
    }

    // Admin puede ver todas las reservas
    if (isAdmin) {
      return { valido: true };
    }

    // Usuario solo puede ver sus propias reservas
    if (reserva.usuario_id !== userId) {
      return { valido: false, error: "No tienes permiso para ver esta reserva" };
    }

    return { valido: true };
  }

  /**
   * Validar que el usuario puede modificar la reserva
   */
  static puedeModificarReserva(reserva, userId, isAdmin) {
    if (!reserva) {
      return { valido: false, error: "Reserva no encontrada" };
    }

    // Solo el dueño o admin puede modificar
    if (reserva.usuario_id !== userId && !isAdmin) {
      return { valido: false, error: "No tienes permiso para modificar esta reserva" };
    }

    if (!reserva.isPendiente()) {
      return { valido: false, error: "Solo se pueden modificar reservas pendientes" };
    }

    return { valido: true };
  }

  /**
   * Validar capacidad de la mesa
   */
  static validarCapacidadMesa(mesa, personas) {
    if (!mesa) {
      return { valido: false, error: "Mesa no encontrada" };
    }

    if (!mesa.tieneCapacidad(personas)) {
      return { valido: false, error: `La mesa tiene capacidad para ${mesa.capacidad} personas` };
    }

    return { valido: true };
  }

  /**
   * Validar que la mesa está disponible
   */
  static validarDisponibilidadMesa(mesa) {
    if (!mesa) {
      return { valido: false, error: "Mesa no encontrada" };
    }

    if (!mesa.isDisponible()) {
      return { valido: false, error: "La mesa no está disponible" };
    }

    return { valido: true };
  }

  // === HELPERS ===

  static esFechaValida(fecha) {
    const date = new Date(fecha);
    if (!(date instanceof Date) || isNaN(date)) return false;
    
    // No permitir fechas pasadas (año anterior o anterior al actual)
    const ahora = new Date();
    const añoActual = ahora.getFullYear();
    const añoFecha = date.getFullYear();
    
    // Verificar que no sea un año pasado
    if (añoFecha < añoActual) {
      return false;
    }
    
    // Si es el año actual, verificar que no sea una fecha pasada
    if (añoFecha === añoActual) {
      const inicioDia = new Date(añoActual, ahora.getMonth(), ahora.getDate());
      inicioDia.setHours(0, 0, 0, 0);
      return date >= inicioDia;
    }
    
    return true;
  }
  
  /**
   * Validar que la hora esté dentro del horario de atención
   */
  static validarHoraAtencion(hora, horaApertura, horaCierre) {
    return hora >= horaApertura && hora <= horaCierre;
  }
  
  /**
   * Validar número máximo de personas
   */
  static validarCapacidadMaxima(personas, capacidadMaxima = 20) {
    if (personas > capacidadMaxima) {
      return { valido: false, error: `Máximo ${capacidadMaxima} personas por reserva` };
    }
    return { valido: true };
  }
  
  /**
   * Validar anticipación mínima (reservar con al menos X horas de anticipación)
   */
  static validarAnticipacion(fechaReserva, horaReserva, horasAnticipacion = 2) {
    const ahora = new Date();
    const reserva = new Date(`${fechaReserva}T${horaReserva}`);
    const horasDiferencia = (reserva - ahora) / (1000 * 60 * 60);
    
    if (horasDiferencia < horasAnticipacion) {
      return { valido: false, error: `Debe reservar con al menos ${horasAnticipacion} horas de anticipación` };
    }
    return { valido: true };
  }
}

module.exports = ReservasPolicy;
