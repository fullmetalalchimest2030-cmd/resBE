const service = require("./clientes.service");

exports.getPerfil = async (req, res) => {
  const data = await service.getPerfil(req.user.userId);
  res.json(data);
};

exports.updatePerfil = async (req, res) => {
  const data = await service.updatePerfil(req.user.userId, req.body);
  res.json(data);
};

// direcciones

exports.listarDirecciones = async (req, res) => {
  res.json(await service.listarDirecciones(req.user.userId));
};

exports.crearDireccion = async (req, res) => {
  res.json(await service.crearDireccion(req.user.userId, req.body));
};

exports.marcarPrincipal = async (req, res) => {
  res.json(await service.marcarPrincipal(req.user.userId, req.params.id));
};

exports.eliminarDireccion = async (req, res) => {
  res.json(await service.eliminarDireccion(req.user.userId, req.params.id));
};

// puntos

exports.obtenerPuntos = async (req, res) => {
  res.json(await service.obtenerPuntos(req.user.userId));
};

exports.listarMovimientos = async (req, res) => {
  res.json(await service.listarMovimientos(req.user.userId));
};

// tags

exports.listarTags = async (req, res) => {
  res.json(await service.listarTags(req.user.userId));
};

exports.agregarTag = async (req, res) => {
  res.json(await service.agregarTag(req.user.userId, req.body.tag));
};

exports.eliminarTag = async (req, res) => {
  res.json(await service.eliminarTag(req.user.userId, req.params.tag));
};
