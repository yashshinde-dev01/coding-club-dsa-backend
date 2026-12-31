const express = require("express");

const {
  getDashboardStats,
  getStudents,
  getStudentProgress,
} = require("../controllers/admin.controllers");

const authMiddleware = require("../middlewares/auth.middleware");
const authAdmin = require("../middlewares/admin.middleware");

const router = express.Router();

router.get(
  "/dashboard/stats",
  authMiddleware,
  authAdmin,
  getDashboardStats
);

router.get(
  "/students",
  authMiddleware,
  authAdmin,
  getStudents
);

router.get(
  "/students/:id/progress",
  authMiddleware,
  authAdmin,
  getStudentProgress
);

module.exports = router;
