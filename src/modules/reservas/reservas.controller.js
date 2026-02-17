const service = require("./reservas.service");

// === RESERVAS PÚBLICAS ===

// Obtener reserva por token (para verificación)
exports.getByToken = async (req, res) => {
  try {
    const { token } = req.params;
    const result = await service.obtenerReservaPorToken(token);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Obtener restaurantes disponibles
exports.getRestaurantes = async (req, res) => {
  try {
    const cadenaId = req.cadenaId; // Del middleware multi-tenant
    const result = await service.obtenerRestaurantes(cadenaId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Obtener horarios de restaurante
exports.getHorariosRestaurante = async (req, res) => {
  try {
    const { restauranteId } = req.params;
    const result = await service.obtenerHorariosRestaurante(restauranteId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// === RESERVAS PROTEGIDAS (USUARIO) ===

// Crear reserva
exports.crear = async (req, res) => {
  try {
    const result = await service.crearReserva(req.user.userId, req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Mis reservas
exports.misReservas = async (req, res) => {
  try {
    const { estado, fechaDesde, fechaHasta } = req.query;
    const filtros = { estado, fechaDesde, fechaHasta };
    const result = await service.listarMisReservas(req.user.userId, filtros);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Mi reserva por ID
exports.miReserva = async (req, res) => {
  try {
    const result = await service.obtenerReserva(req.params.id, req.user.userId, false);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Modificar mi reserva
exports.modificar = async (req, res) => {
  try {
    const result = await service.modificarReserva(
      req.params.id,
      req.user.userId,
      false,
      req.body
    );
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Cancelar mi reserva
exports.cancelar = async (req, res) => {
  try {
    const { motivo } = req.body;
    const result = await service.cancelarReserva(
      req.params.id,
      req.user.userId,
      false,
      motivo
    );
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Mis puntos de lealtad
exports.misPuntos = async (req, res) => {
  try {
    const result = await service.obtenerMisPuntos(req.user.userId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// === RESERVAS ADMIN ===

// Listar todas las reservas
exports.listar = async (req, res) => {
  try {
    const { estado, fecha, restauranteId } = req.query;
    const filtros = { estado, fecha, restauranteId };
    const cadenaId = req.cadenaId || null; // Del middleware multi-tenant
    const result = await service.listarReservas(filtros, cadenaId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Obtener reserva por ID (admin)
exports.getById = async (req, res) => {
  try {
    const isAdmin = req.user.rolId === "Administrador";
    const result = await service.obtenerReserva(req.params.id, req.user.userId, isAdmin);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Cambiar estado (admin)
exports.cambiarEstado = async (req, res) => {
  try {
    const { estado, notas } = req.body;
    const isAdmin = req.user.rolId === "Administrador";
    const result = await service.cambiarEstado(
      req.params.id,
      estado,
      req.user.userId,
      isAdmin,
      notas
    );
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Modificar reserva (admin)
exports.modificarAdmin = async (req, res) => {
  try {
    const isAdmin = req.user.rolId === "Administrador";
    const result = await service.modificarReserva(
      req.params.id,
      req.user.userId,
      isAdmin,
      req.body
    );
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Cancelar reserva (admin)
exports.cancelarAdmin = async (req, res) => {
  try {
    const { motivo } = req.body;
    const isAdmin = req.user.rolId === "Administrador";
    const result = await service.cancelarReserva(
      req.params.id,
      req.user.userId,
      isAdmin,
      motivo
    );
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};
