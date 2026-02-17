const service = require("./restaurantes.service");

// Listar restaurantes
exports.listar = async (req, res) => {
  try {
    const filtros = {};
    
    if (req.query.cadenaId) {
      filtros.cadenaId = req.query.cadenaId;
    }
    
    const result = await service.listarRestaurantes(filtros);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Obtener restaurante específico
exports.obtener = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await service.obtenerRestaurante(id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Crear restaurante (solo admin)
exports.crear = async (req, res) => {
  try {
    const result = await service.crearRestaurante(req.user, req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Actualizar restaurante
exports.actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await service.actualizarRestaurante(req.user, id, req.body);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Eliminar restaurante (soft delete)
exports.eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await service.eliminarRestaurante(req.user, id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};
