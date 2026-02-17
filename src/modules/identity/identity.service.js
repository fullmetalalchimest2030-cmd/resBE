const repo = require("./identity.repository");
const rules = require("./identity.rules");
const { IdentityType } = require("./identity.types");

exports.validateIdentity = async (identity) => {
  rules.ensureIdentityExists(identity);

  if (identity.type === IdentityType.USER) {
    const user = await repo.findUserById(identity.userId);
    rules.ensureUserActive(user);
    return;
  }

  if (identity.type === IdentityType.GUEST) {
    const session = await repo.findSessionById(identity.sessionId);
    rules.ensureSessionValid(session);
    return;
  }
};
