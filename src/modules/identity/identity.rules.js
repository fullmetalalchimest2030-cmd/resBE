exports.ensureIdentityExists = (identity) => {
  if (!identity.type) {
    throw { status: 401, message: "Identidad no válida" };
  }
};

exports.ensureUserActive = (user) => {
  if (!user || user.estado !== "activo") {
    throw { status: 403, message: "Usuario inactivo" };
  }
};

exports.ensureSessionValid = (session) => {
  if (!session) {
    throw { status: 401, message: "Sesión inválida" };
  }

  if (new Date(session.expira_at) < new Date()) {
    throw { status: 401, message: "Sesión expirada" };
  }
};
