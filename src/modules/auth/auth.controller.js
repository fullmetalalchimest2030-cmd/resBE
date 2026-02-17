const authService = require("./auth.service");

exports.register = async (req, res) => {
  try {
    const result = await authService.register(req.body, req);
    return res.status(201).json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const result = await authService.login(req.body, req);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
};

exports.requestEmailCode = async (req, res) => {
  try {
    const result = await authService.requestEmailCode(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const result = await authService.refreshToken(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
};

exports.logout = async (req, res) => {
  try {
    // Extraer userId del token si está disponible
    const authHeader = req.headers.authorization;
    let userId = null;
    
    if (authHeader) {
      try {
        const jwt = require("jsonwebtoken");
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.userId;
      } catch (e) {
        // Ignorar errores de token
      }
    }

    const result = await authService.logout({ ...req.body, userId });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
};
