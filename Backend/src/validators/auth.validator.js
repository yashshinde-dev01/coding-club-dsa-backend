const { body, validationResult } = require("express-validator");

// Signup validation
const signupValidator = [
  body("username").trim().notEmpty().withMessage("Username is required"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email"),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must contain at least 6 characters"),
];

// Login validation
const loginValidator = [
  body().custom((value, { req }) => {
    const { email, username } = req.body;

    if (!email && !username) {
      throw new Error("Email or username is required");
    }

    if (email && username) {
      throw new Error("Provide either email or username, not both");
    }

    return true;
  }),

  body("email")
    .if(body("email").exists())
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage("Invalid email format"),

  body("username")
    .if(body("username").exists())
    .trim()
    .notEmpty()
    .withMessage("Username cannot be empty"),

  body("password").notEmpty().withMessage("Password is required"),
];

// Middleware to check validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};

module.exports = {
  signupValidator,
  loginValidator,
  validate,
};
