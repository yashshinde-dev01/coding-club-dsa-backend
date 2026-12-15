const jwt = require("jsonwebtoken");

const ApiError = require("../utils/ApiError");

async function authAdmin(req, res, next) {
  try {
    const token = req.cookies.token;

    if (!token) {
      throw new ApiError(401, "Unauthorized");
    }
    const decoded = jwt.verify(token, process.env.SCERET_TOKEN);

    if (decoded.role != "admin") {
      throw new ApiError(403, "you don't have acess");
    }
    req.user = decoded;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authAdmin;
