const db = require("../../config/db");

exports.findByEmail = async (email) => {
  const { rows } = await db.query(
    "SELECT * FROM usuarios WHERE email = $1",
    [email]
  );
  return rows[0];
};

exports.findById = async (id) => {
  const { rows } = await db.query(
    "SELECT * FROM usuarios WHERE id = $1",
    [id]
  );
  return rows[0];
};

exports.createUser = async (data) => {
  const { email, passwordHash, nombre, apellido, telefono,dni } = data;

  const { rows } = await db.query(
    `INSERT INTO usuarios (email, password_hash, nombre, apellido, telefono,dni, rol_id)
     VALUES ($1, $2, $3, $4, $5,$6, (SELECT id FROM roles WHERE nombre = 'Cliente'))
     RETURNING id`,
    [email, passwordHash, nombre, apellido, telefono,dni]
  );
  return rows[0];
};

exports.createClientProfile = async (userId) => {
  await db.query(
    "INSERT INTO perfiles_clientes (usuario_id) VALUES ($1)",
    [userId]
  );
};

exports.saveEmailVerification = async ({ email, codigo, expiraAt }) => {
  await db.query(
    `INSERT INTO email_verifications (email, codigo, expira_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (email)
     DO UPDATE SET
       codigo = EXCLUDED.codigo,
       expira_at = EXCLUDED.expira_at,
       intentos = 0`,
    [email, codigo, expiraAt]
  );
};

exports.findEmailVerification = async (email) => {
  const { rows } = await db.query(
    "SELECT * FROM email_verifications WHERE email = $1",
    [email]
  );
  return rows[0];
};

exports.deleteEmailVerification = async (email) => {
  await db.query(
    "DELETE FROM email_verifications WHERE email = $1",
    [email]
  );
};

// === FUNCIONES DE SESIÓN ===
// Nota: La tabla sesiones tiene: id, usuario_id, token_dispositivo, data_temporal(JSONB), expira_at, creado_at
// El refresh_token se guarda dentro de data_temporal por no tener columna propia

exports.createSession = async (data) => {
  const { usuario_id, token_dispositivo, expira_at, data_temporal } = data;

  // Guardar refresh_token dentro de data_temporal
  const sessionData = {
    ...data_temporal,
    refreshToken: data.refresh_token
  };

  const { rows } = await db.query(
    `INSERT INTO sesiones (usuario_id, token_dispositivo, expira_at, data_temporal)
     VALUES ($1, $2, $3, $4)
     RETURNING id, usuario_id, token_dispositivo, expira_at, creado_at, data_temporal`,
    [usuario_id, token_dispositivo, expira_at, sessionData]
  );
  return rows[0];
};

exports.findSessionByRefreshToken = async (refreshToken) => {
  // Buscar en data_temporal->>'refreshToken'
  const { rows } = await db.query(
    `SELECT s.id, s.usuario_id, s.token_dispositivo, s.expira_at, s.creado_at, s.data_temporal, u.estado as usuario_estado
     FROM sesiones s
     JOIN usuarios u ON s.usuario_id = u.id
     WHERE s.data_temporal->>'refreshToken' = $1 AND s.expira_at > NOW()`,
    [refreshToken]
  );
  return rows[0];
};

exports.findSessionByAccessToken = async (accessToken) => {
  // Buscar en data_temporal->>'accessToken'
  const { rows } = await db.query(
    `SELECT s.id, s.usuario_id, s.token_dispositivo, s.expira_at, s.creado_at, s.data_temporal
     FROM sesiones s
     WHERE s.data_temporal->>'accessToken' = $1 AND s.expira_at > NOW()`,
    [accessToken]
  );
  return rows[0];
};

exports.findSessionByDeviceToken = async (tokenDispositivo) => {
  const { rows } = await db.query(
    `SELECT s.id, s.usuario_id, s.token_dispositivo, s.expira_at, s.creado_at, s.data_temporal
     FROM sesiones s
     WHERE s.token_dispositivo = $1 AND s.expira_at > NOW()`,
    [tokenDispositivo]
  );
  return rows[0];
};

exports.deleteSession = async (sessionId) => {
  await db.query("DELETE FROM sesiones WHERE id = $1", [sessionId]);
};

exports.deleteSessionByRefreshToken = async (refreshToken) => {
  await db.query(
    "DELETE FROM sesiones WHERE data_temporal->>'refreshToken' = $1",
    [refreshToken]
  );
};

exports.deleteAllUserSessions = async (usuarioId) => {
  await db.query("DELETE FROM sesiones WHERE usuario_id = $1", [usuarioId]);
};

exports.updateSessionExpiry = async (sessionId, newExpiry) => {
  await db.query(
    "UPDATE sesiones SET expira_at = $1 WHERE id = $2",
    [newExpiry, sessionId]
  );
};
