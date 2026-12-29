const express = require("express");

const {
  getCoinBalance,getCoinHistory
} = require("../controllers/coins.controllers");

const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/balance", authMiddleware, getCoinBalance);
router.get("/history", authMiddleware, getCoinHistory);

module.exports = router;