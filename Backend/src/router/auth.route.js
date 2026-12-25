
const express = require('express');

const {
    registerUser,
    logoutUser,
    LoginUser,
    getCurrentUser
} = require('../controllers/auth.controllers');

const authMiddleware = require('../middlewares/auth.middleware');
const { loginLimiter } = require('../middlewares/rateLimit.middleware');

const router = express.Router();

const {
    signupValidator,
    loginValidator,
    validate
} = require('../validators/auth.validator');

router.post('/register', signupValidator, validate, registerUser);

router.post('/login', loginLimiter, loginValidator, validate, LoginUser);

router.post('/logout', logoutUser);

router.get('/me', authMiddleware, getCurrentUser);

module.exports = router;
