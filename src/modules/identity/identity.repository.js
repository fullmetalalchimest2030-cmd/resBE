const db = require("../../config/db");

exports.findUserById = async (id) => {
  const { rows } = await db.query(
    "SELECT id, estado, rol_id FROM usuarios WHERE id = $1",
    [id]
  );
  return rows[0];
};

exports.findSessionById = async (sessionId) => {
  const { rows } = await db.query(
    "SELECT id, expira_at FROM sesiones WHERE id = $1",
    [sessionId]
  );
  return rows[0];
};

exports.findReservaByToken = async (token) => {
  const { rows } = await db.query(
    "SELECT id, usuario_id FROM reservas WHERE token_reserva = $1",
    [token]
  );
  return rows[0];
};
