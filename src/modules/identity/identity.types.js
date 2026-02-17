exports.IdentityType = {
  USER: "user",
  GUEST: "guest"
};

exports.createEmptyIdentity = () => ({
  type: null,
  userId: null,
  roleId: null,
  sessionId: null,
  tokenReserva: null
});
