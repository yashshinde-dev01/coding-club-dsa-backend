const express = require("express");
const {
  uploadquestions,
  getAllQuestions,
  getQuestionById,
  updateQuestionbyId,
  deleteQuestionById,
  getQuestionByday,
  filterQueByTopic,
  filterQueByDifficulty,
  getRoadmapStatus
} = require("../controllers/questions.controllers");

const authAdmin = require("../middlewares/admin.middleware");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", authMiddleware, authAdmin, uploadquestions);
router.get("/allquestions", getAllQuestions);
router.get("/roadmap-status", getRoadmapStatus);
router.get("/day/:day", getQuestionByday);
router.get("/allquestions/:queId", getQuestionById);
router.get("/topic", filterQueByTopic);
router.get("/difficulty", filterQueByDifficulty);
router.patch(
  "/updateQuestion/:queId",
  authMiddleware,
  authAdmin,
  updateQuestionbyId,
);
router.delete(
  "/deletequestion/:queId",
  authMiddleware,
  authAdmin,
  deleteQuestionById,
);

module.exports = router;
