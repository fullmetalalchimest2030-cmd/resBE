const { IdentityType, createEmptyIdentity } = require("./identity.types");

exports.buildIdentityContext = ({ user, sessionId, tokenReserva }) => {
  const identity = createEmptyIdentity();

  // Usuario autenticado (JWT ya validado por auth)
  if (user) {
    identity.type = IdentityType.USER;
    identity.userId = user.userId;
    identity.roleId = user.rolId;
    return identity;
  }

  // Invitado con sesión
  if (sessionId) {
    identity.type = IdentityType.GUEST;
    identity.sessionId = sessionId;
    identity.tokenReserva = tokenReserva || null;
    return identity;
  }

  return identity;
};
