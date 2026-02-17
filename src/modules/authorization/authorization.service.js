const rules = require("./authorization.rules");

exports.authorize = (identity, checks = []) => {
  rules.requireIdentity(identity);

  for (const check of checks) {
    check(identity);
  }
};
