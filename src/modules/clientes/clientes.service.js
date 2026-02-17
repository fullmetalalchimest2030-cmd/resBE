const repo = require("./clientes.repository");

// PERFIL

exports.getPerfil = async (userId) => {
  console.log(userId)
  return repo.getPerfil(userId);
};

exports.updatePerfil = async (userId, data) => {
  return repo.updatePerfil(userId, data);
};

// DIRECCIONES

exports.listarDirecciones = (userId) => repo.listarDirecciones(userId);

exports.crearDireccion = (userId, data) =>
  repo.crearDireccion(userId, data);

exports.marcarPrincipal = async (userId, direccionId) => {
  await repo.clearPrincipal(userId);
  return repo.marcarPrincipal(userId, direccionId);
};

exports.eliminarDireccion = (userId, direccionId) =>
  repo.eliminarDireccion(userId, direccionId);

// PUNTOS

exports.obtenerPuntos = (userId) => repo.obtenerPuntos(userId);

exports.listarMovimientos = (userId) =>
  repo.listarMovimientos(userId);

// TAGS

exports.listarTags = (userId) => repo.listarTags(userId);

exports.agregarTag = (userId, tag) => repo.agregarTag(userId, tag);

exports.eliminarTag = (userId, tag) =>
  repo.eliminarTag(userId, tag);
