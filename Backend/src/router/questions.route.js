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
} = require("../controllers/questions.controllers");

const authAdmin = require("../middlewares/admin.middleware");

const router = express.Router();

router.post("/", authAdmin, uploadquestions);
router.get("/allquestions", getAllQuestions);
router.get("/day/:day", getQuestionByday);
router.get("/allquestions/:queId", getQuestionById);
router.get("/topic", filterQueByTopic);
router.get("/difficulty", filterQueByDifficulty);
router.patch("/updateQuestion/:queId", authAdmin, updateQuestionbyId);
router.delete("/deletequestion/:queId", authAdmin, deleteQuestionById);

module.exports = router;
