const express = require("express");

const {
  addToRevisionSheet,
  getRevisionSheet,
  removeFromRevisionSheet,
} = require("../controllers/revisionSheet.controllers.js");

const authMiddleware = require("../middlewares/auth.middleware.js");

const router = express.Router();


router.post("/:questionId", authMiddleware, addToRevisionSheet);

router.get("/", authMiddleware, getRevisionSheet);


router.delete("/:questionId", authMiddleware, removeFromRevisionSheet);

module.exports = router;
