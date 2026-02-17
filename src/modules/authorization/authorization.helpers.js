const rules = require("./authorization.rules");

exports.onlyUser = () => (identity) => {
  rules.requireUser(identity);
};

exports.onlyGuest = () => (identity) => {
  rules.requireGuest(identity);
};

exports.onlyRoles = (...roles) => (identity) => {
  rules.requireRole(identity, roles);
};
