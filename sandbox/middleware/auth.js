const jwt = require("jsonwebtoken");

const SECRET = "mySecretKey123";

function requireLogin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Backend đang chạy",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Backend đang chạy",
    });
  }
}

module.exports = requireLogin;
