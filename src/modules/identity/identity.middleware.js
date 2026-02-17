const { buildIdentityContext } = require("./identity.context");
const identityService = require("./identity.service");

exports.identityMiddleware = async (req, res, next) => {
  try {
    const sessionId =
      req.cookies?.session_id || req.headers["x-session-id"];

    const tokenReserva =
      req.headers["x-reserva-token"] || req.query.token_reserva;

    const identity = buildIdentityContext({
      user: req.user || null,
      sessionId,
      tokenReserva
    });

    await identityService.validateIdentity(identity);

    req.identity = identity;
    next();
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ error: err.message });
  }
};
