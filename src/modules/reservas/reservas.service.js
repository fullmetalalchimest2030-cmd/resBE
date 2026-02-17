const repo = require("./reservas.repository");
const { Reserva, estadoReserva } = require("./reservas.entity");
const ReservasPolicy = require("./reservas.policy");

// === USE CASES ===

/**
 * Crear nueva reserva
 */
exports.crearReserva = async (userId, data, cadenaId = null) => {
  // Validar datos de entrada
  const validacion = ReservasPolicy.validarCreacion(data);
  if (!validacion.valido) {
    throw { status: 400, message: validacion.errores.join(", ") };
  }

  // Validar capacidad máxima de personas
  const capacidad = ReservasPolicy.validarCapacidadMaxima(data.personas);
  if (!capacidad.valido) {
    throw { status: 400, message: capacidad.error };
  }

  // Validar anticipación mínima (2 horas)
  const anticipacion = ReservasPolicy.validarAnticipacion(data.fecha, data.horaInicio, 2);
  if (!anticipacion.valido) {
    throw { status: 400, message: anticipacion.error };
  }

  // Verificar que el restaurante existe
  const restaurante = await repo.getRestauranteById(data.restauranteId);
  if (!restaurante) {
    throw { status: 404, message: "Restaurante no encontrado" };
  }

  // Verificar disponibilidad de la mesa si se específica
  if (data.mesaId) {
    const mesa = await repo.getMesaById(data.mesaId);
    
    const dispMesa = ReservasPolicy.validarDisponibilidadMesa(mesa);
    if (!dispMesa.valido) {
      throw { status: 400, message: dispMesa.error };
    }

    const capacidad = ReservasPolicy.validarCapacidadMesa(mesa, data.personas);
    if (!capacidad.valido) {
      throw { status: 400, message: capacidad.error };
    }

    // Verificar que no haya conflicto de horarios
    const disponible = await repo.verificarDisponibilidadMesa(
      data.mesaId, 
      data.fecha, 
      data.horaInicio, 
      data.horaFinal
    );
    if (!disponible) {
      throw { status: 400, message: "La mesa no está disponible en ese horario" };
    }
  }

  // Crear reserva
  const reserva = await repo.crearReserva({
    restauranteId: data.restauranteId,
    mesaId: data.mesaId,
    usuarioId: userId,
    fecha: data.fecha,
    personas: data.personas,
    horaInicio: data.horaInicio,
    horaFinal: data.horaFinal
  });

  return new Reserva(reserva).toJSON();
};

/**
 * Obtener reserva por ID
 */
exports.obtenerReserva = async (id, userId, isAdmin) => {
  const reserva = await repo.getReservaById(id);
  
  if (!reserva) {
    throw { status: 404, message: "Reserva no encontrada" };
  }

  const permiso = ReservasPolicy.puedeVerReserva(reserva, userId, isAdmin);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  return new Reserva(reserva).toJSON();
};

/**
 * Obtener reserva por token (público)
 */
exports.obtenerReservaPorToken = async (token) => {
  const reserva = await repo.getReservaByToken(token);
  
  if (!reserva) {
    throw { status: 404, message: "Reserva no encontrada" };
  }

  return new Reserva(reserva).toJSON();
};

/**
 * Listar reservas del usuario
 */
exports.listarMisReservas = async (userId, filtros = {}) => {
  return repo.listarReservasUsuario(userId, filtros);
};

/**
 * Listar todas las reservas (admin)
 */
exports.listarReservas = async (filtros = {}, cadenaId = null) => {
  return repo.listarTodasReservas(filtros, cadenaId);
};

/**
 * Modificar reserva
 */
exports.modificarReserva = async (id, userId, isAdmin, data) => {
  const reserva = await repo.getReservaById(id);
  
  if (!reserva) {
    throw { status: 404, message: "Reserva no encontrada" };
  }

  const permiso = ReservasPolicy.puedeModificarReserva(reserva, userId, isAdmin);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  // Validar datos de modificación
  const validacion = ReservasPolicy.validarModificacion(data);
  if (!validacion.valido) {
    throw { status: 400, message: validacion.errores.join(", ") };
  }

  // Si se modifica la fecha, validar anticipación
  if (data.fecha || data.horaInicio) {
    const fechaReserva = data.fecha || reserva.fecha;
    const horaReserva = data.horaInicio || reserva.hora_inicio;
    const anticipacion = ReservasPolicy.validarAnticipacion(fechaReserva, horaReserva, 2);
    if (!anticipacion.valido) {
      throw { status: 400, message: anticipacion.error };
    }
  }

  // Si se modifica el número de personas, validar capacidad máxima
  if (data.personas) {
    const capacidad = ReservasPolicy.validarCapacidadMaxima(data.personas);
    if (!capacidad.valido) {
      throw { status: 400, message: capacidad.error };
    }
  }

  const actualizada = await repo.actualizarReserva(id, data);
  return new Reserva(actualizada).toJSON();
};

/**
 * Cambiar estado de reserva
 */
exports.cambiarEstado = async (id, nuevoEstado, userId, isAdmin, notas) => {
  const reserva = await repo.getReservaById(id);
  
  if (!reserva) {
    throw { status: 404, message: "Reserva no encontrada" };
  }

  // Validar transición de estado
  const validacion = ReservasPolicy.validarCambioEstado(reserva.estado, nuevoEstado);
  if (!validacion.valido) {
    throw { status: 400, message: validacion.errores.join(", ") };
  }

  const actualizada = await repo.cambiarEstadoReserva(id, nuevoEstado, notas);
  
  // Si la reserva se completa, agregar puntos de lealtad
  if (nuevoEstado === estadoReserva.COMPLETADA && reserva.usuario_id) {
    try {
      const puntosGanados = await repo.agregarPuntosLealtad(
        reserva.usuario_id,
        reserva.personas || 1
      );
      console.log(`🎁 Puntos de lealtad agregados: ${puntosGanados} para usuario ${reserva.usuario_id}`);
    } catch (errPuntos) {
      // No fallar la operación si fallan los puntos
      console.error("❌ Error al agregar puntos de lealtad:", errPuntos.message);
    }
  }

  return new Reserva(actualizada).toJSON();
};

/**
 * Cancelar reserva
 */
exports.cancelarReserva = async (id, userId, isAdmin, motivo) => {
  const reserva = await repo.getReservaById(id);
  
  if (!reserva) {
    throw { status: 404, message: "Reserva no encontrada" };
  }

  const permiso = ReservasPolicy.puedeVerReserva(reserva, userId, isAdmin);
  if (!permiso.valido) {
    throw { status: 403, message: permiso.error };
  }

  const puedeCancelar = ReservasPolicy.puedeCancelar(reserva);
  if (!puedeCancelar.valido) {
    throw { status: 400, message: puedeCancelar.error };
  }

  const cancelada = await repo.cambiarEstadoReserva(id, estadoReserva.CANCELADA, motivo);
  return new Reserva(cancelada).toJSON();
};

/**
 * Obtener restaurantes disponibles
 */
exports.obtenerRestaurantes = async (cadenaId = null) => {
  return repo.listarRestaurantes(cadenaId);
};

/**
 * Obtener horarios de un restaurante
 */
exports.obtenerHorariosRestaurante = async (restauranteId) => {
  const restaurante = await repo.getRestauranteById(restauranteId);
  if (!restaurante) {
    throw { status: 404, message: "Restaurante no encontrado" };
  }
  return repo.getHorariosRestaurante(restauranteId);
};

/**
 * Obtener puntos de lealtad del cliente
 */
exports.obtenerMisPuntos = async (userId) => {
  const puntos = await repo.getPuntosCliente(userId);
  return { puntosLealtad: puntos };
};
