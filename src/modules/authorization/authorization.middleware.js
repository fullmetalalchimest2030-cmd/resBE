const authorizationService = require("./authorization.service");

exports.authorization = (...checks) => {
  return (req, res, next) => {
    try {
      authorizationService.authorize(req.identity, checks);
      next();
    } catch (err) {
      return res
        .status(err.status || 500)
        .json({ error: err.message });
    }
  };
};
