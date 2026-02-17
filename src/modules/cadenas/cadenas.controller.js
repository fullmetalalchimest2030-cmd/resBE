const service = require("./cadenas.service");

/**
 * Middleware para verificar superadmin
 */
const requireSuperAdmin = (req, res, next) => {
  // El middleware de auth ya puso la info del usuario en req.user
  // Ahora verificamos que sea superadmin
  if (!req.user || req.user.is_superadmin !== true) {
    return res.status(403).json({ error: "Solo el superadmin puede acceder" });
  }
  next();
};

// === RUTAS SOLO SUPERADMIN ===

// Listar todas las cadenas
const listar = async (req, res) => {
  try {
    const result = await service.listarCadenas(req.user);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Crear cadena
const crear = async (req, res) => {
  try {
    const result = await service.crearCadena(req.user, req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Eliminar cadena (soft delete)
const eliminar = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await service.eliminarCadena(req.user, id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Obtener cadena específica
const obtener = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await service.obtenerCadena(id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Asignar admin a cadena
const asignarAdmin = async (req, res) => {
  try {
    const { cadenaId } = req.params;
    const { usuarioId } = req.body;
    
    const result = await service.asignarAdminCadena(req.user, cadenaId, usuarioId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Remover admin de cadena
const removerAdmin = async (req, res) => {
  try {
    const { cadenaId, usuarioId } = req.params;
    const result = await service.removerAdminCadena(req.user, cadenaId, usuarioId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// Obtener admins de cadena
const obtenerAdmins = async (req, res) => {
  try {
    const { cadenaId } = req.params;
    const result = await service.obtenerAdminsDeCadena(cadenaId);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

module.exports = {
  requireSuperAdmin,
  listar,
  crear,
  eliminar,
  obtener,
  asignarAdmin,
  removerAdmin,
  obtenerAdmins
};
