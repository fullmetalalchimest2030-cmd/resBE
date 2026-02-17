const { AuthorizationError } = require("./authorization.types");

exports.requireIdentity = (identity) => {
  if (!identity || !identity.type) {
    throw AuthorizationError.UNAUTHORIZED;
  }
};

exports.requireUser = (identity) => {
  if (identity.type !== "user") {
    throw AuthorizationError.UNAUTHORIZED;
  }
};

exports.requireGuest = (identity) => {
  if (identity.type !== "guest") {
    throw AuthorizationError.UNAUTHORIZED;
  }
};

exports.requireRole = (identity, allowedRoles = []) => {
  if (!allowedRoles.includes(identity.roleId)) {
    throw AuthorizationError.FORBIDDEN;
  }
};
