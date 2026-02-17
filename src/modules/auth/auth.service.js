const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const authRepo = require("./auth.repository");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const JWT_EXPIRES = process.env.JWT_EXPIRES || "15m";
const JWT_REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || "7d";

const generarCodigo = () => Math.floor(100000 + Math.random() * 900000).toString();

// Generar tokens aleatorios para sesión
const generarToken = () => crypto.randomBytes(64).toString("hex");

// Calcular fecha de expiración
const calcularExpiracion = (expiresIn) => {
  const expiresInMs = parseExpiresIn(expiresIn);
  return new Date(Date.now() + expiresInMs);
};

// Convertir expiresIn (como "7d" o "15m") a milisegundos
const parseExpiresIn = (expiresIn) => {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) return 15 * 60 * 1000; // default 15 minutos

  const value = parseInt(match[1]);
  const unit = match[2];

  const units = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };

  return value * (units[unit] || 60 * 1000);
};

exports.register = async (data, req) => {
  const { email, password, nombre, apellido, telefono,dni, codigo } = data;

  if (!email || !password || !nombre || !codigo || !dni) {
    throw { status: 400, message: "Datos incompletos" };
  }

  const exists = await authRepo.findByEmail(email);
  if (exists) {
    throw { status: 409, message: "El email ya está registrado" };
  }

  const verification = await authRepo.findEmailVerification(email);

  if (!verification) {
    throw { status: 400, message: "Solicita el código de verificación" };
  }

  if (verification.codigo !== codigo) {
    throw { status: 400, message: "Código inválido" };
  }

  if (new Date(verification.expira_at) < new Date()) {
    throw { status: 400, message: "Código expirado" };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await authRepo.createUser({
    email,
    passwordHash,
    nombre,
    apellido,
    telefono,
    dni
  });

  await authRepo.createClientProfile(user.id);

  await authRepo.deleteEmailVerification(email);

  return { message: "Registro exitoso" };
};

exports.requestEmailCode = async ({ email }) => {
  if (!email) {
    throw { status: 400, message: "Email requerido" };
  }

  const exists = await authRepo.findByEmail(email);
  if (exists) {
    throw { status: 409, message: "Repete muchiacho" };
  }

  const codigo = generarCodigo();
  const expiraAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

  await authRepo.saveEmailVerification({
    email,
    codigo,
    expiraAt
  });

  // 📩 Aquí luego conectas tu proveedor de correo
  console.log("Código de verificación:", codigo);

  return { message: "Código enviado al correo" };
};

// === FUNCIONES DE SESIÓN ===

exports.refreshToken = async (data) => {
  const { refreshToken } = data;

  if (!refreshToken) {
    throw { status: 400, message: "Refresh token requerido" };
  }

  // Verificar el refresh token
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
  } catch (err) {
    throw { status: 401, message: "Refresh token inválido o expirado" };
  }

  // Buscar la sesión en la base de datos
  const session = await authRepo.findSessionByRefreshToken(refreshToken);
  if (!session) {
    throw { status: 401, message: "Sesión no encontrada o expirada" };
  }

  // Obtener el usuario para obtener rolId
  const user = await authRepo.findById(decoded.userId);
  if (!user) {
    throw { status: 401, message: "Usuario no encontrado" };
  }

  // Verificar que el usuario aún esté activo
  if (session.usuario_estado !== "activo") {
    await authRepo.deleteSession(session.id);
    throw { status: 401, message: "Usuario inactivo" };
  }

  // Generar nuevos tokens
  const newAccessToken = jwt.sign(
    { userId: user.id, rolId: user.rol_id },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );

  const newRefreshToken = jwt.sign(
    { userId: user.id, tipo: "refresh" },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES }
  );

  // Nueva expiración
  const newExpiraAt = calcularExpiracion(JWT_REFRESH_EXPIRES);

  // Actualizar sesión en la base de datos (invalidar old refresh token)
  await authRepo.deleteSession(session.id);

  // Obtener data_temporal original
  const prevDataTemporal = session.data_temporal || {};

  await authRepo.createSession({
    usuario_id: session.usuario_id,
    refresh_token: newRefreshToken,
    token_dispositivo: session.token_dispositivo,
    expira_at: newExpiraAt,
    data_temporal: {
      ...prevDataTemporal,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      refreshedAt: new Date().toISOString()
    }
  });

  return {
    token: newAccessToken,
    refreshToken: newRefreshToken,
    expiresIn: JWT_EXPIRES,
    expiresInMs: parseExpiresIn(JWT_EXPIRES)
  };
};

exports.logout = async (data) => {
  const { refreshToken, tokenDispositivo, allDevices } = data;

  if (allDevices) {
    // Cerrar todas las sesiones del usuario
    if (data.userId) {
      await authRepo.deleteAllUserSessions(data.userId);
      return { message: "Sesiones cerradas en todos los dispositivos" };
    }
    throw { status: 400, message: "User ID requerido para cerrar todas las sesiones" };
  }

  if (refreshToken) {
    // Cerrar sesión específica por refresh token
    await authRepo.deleteSessionByRefreshToken(refreshToken);
    return { message: "Sesión cerrada correctamente" };
  }

  if (tokenDispositivo) {
    // Cerrar sesión por token de dispositivo
    const sessionByDevice = await authRepo.findSessionByDeviceToken(tokenDispositivo);
    if (sessionByDevice) {
      await authRepo.deleteSession(sessionByDevice.id);
    }
    return { message: "Sesión del dispositivo cerrada" };
  }

  throw { status: 400, message: "Se requiere refreshToken o tokenDispositivo" };
};

exports.validateSession = async (accessToken) => {
  if (!accessToken) {
    throw { status: 401, message: "Token de acceso requerido" };
  }

  // Verificar el token
  let decoded;
  try {
    decoded = jwt.verify(accessToken, JWT_SECRET);
  } catch (err) {
    throw { status: 401, message: "Token de acceso inválido o expirado" };
  }

  // Verificar que la sesión exista y esté válida
  const session = await authRepo.findSessionByAccessToken(accessToken);
  if (!session) {
    throw { status: 401, message: "Sesión no encontrada o expirada" };
  }

  return {
    userId: decoded.userId,
    rolId: decoded.rolId,
    sessionId: session.id
  };
};

exports.login = async (data, req) => {
  const { email, password } = data;

  if (!email || !password) {
    throw { status: 400, message: "Credenciales incompletas" };
  }

  const user = await authRepo.findByEmail(email);
  if (!user || user.estado !== "activo") {
    throw { status: 401, message: "Credenciales inválidas" };
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    throw { status: 401, message: "Credenciales inválidas" };
  }

  // Generar tokens
  const accessToken = jwt.sign(
    { userId: user.id, rolId: user.rol_id },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );

  const refreshToken = jwt.sign(
    { userId: user.id, tipo: "refresh" },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES }
  );

  // Generar token de dispositivo único
  const tokenDispositivo = generarToken();

  // Calcular expiración (usar la más corta entre access y refresh)
  const expiraAt = calcularExpiracion(JWT_REFRESH_EXPIRES);

  // Obtener información del dispositivo desde req
  const userAgent = req?.headers?.["user-agent"] || "Unknown";
  const ip = req?.ip || req?.connection?.remoteAddress || "Unknown";

  // Guardar sesión en la base de datos (tokens guardados en data_temporal)
  await authRepo.createSession({
    usuario_id: user.id,
    refresh_token: refreshToken,
    token_dispositivo: tokenDispositivo,
    expira_at: expiraAt,
    data_temporal: {
      accessToken,
      refreshToken,
      userAgent,
      ip,
      loginAt: new Date().toISOString()
    }
  });

  return {
    token: accessToken,
    refreshToken,
    tokenDispositivo,
    expiresIn: JWT_EXPIRES,
    expiresInMs: parseExpiresIn(JWT_EXPIRES),
    usuario: {
      id: user.id,
      nombre: user.nombre,
      rolId: user.rol_id
    }
  };
};
