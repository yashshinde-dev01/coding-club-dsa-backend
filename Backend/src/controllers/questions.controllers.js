const QuestionModel = require("../models/questions.models");
const ApiError = require("../utils/ApiError");

function isValidUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
async function uploadquestions(req, res, next) {
  try {
    const {
      title,
      description,
      difficulty,
      topic,
      day,
      problemLink,
    } = req.body;

    if (
      !title||
      !description ||
      !difficulty ||
      !topic ||
      !problemLink ||
      day === undefined ||
      day === null
    ) {
      throw new ApiError(400, "All fields are required");
    }
    if (!isValidUrl(problemLink)) {
      throw new ApiError(400, "Please provide a valid problem URL");
    }

    if (!Number.isInteger(Number(day)) || Number(day) < 1 || Number(day) > 50) {
      throw new ApiError(400, "Day must be an integer between 1 and 50");
    }
    const QueExist = await QuestionModel.findOne({problemLink});

    if (QueExist) {
      throw new ApiError(409, "Question already exist");
    }

    const quedb = await QuestionModel.create({
      title: title,
      topic: topic,
      description: description,
      difficulty: difficulty,
      day: day,
      problemLink: problemLink,
    });
    res.status(201).json({
      message: "question created/upload scucessfully",
      quedb,
    });
  } catch (err) {
    next(err);
  }
}

async function getAllQuestions(req, res, next) {
  const questions = await QuestionModel.find({
    isActive: true,
  });
  res.status(200).json({
    message: "all questions feached succesfully",
    questions,
  });
}

async function getQuestionById(req, res, next) {
  try {
    const queId = req.params.queId;

    const que = await QuestionModel.findById(queId);

    if (!que) {
      throw new ApiError(404, "Question not found");
    }

    return res.status(200).json({
      message: "Particular question fetched successfully",
      que,
    });
  } catch (err) {
    next(err);
  }
}

async function updateQuestionbyId(req, res, next) {
  try {
    const queId = req.params.queId;

    const existid = await QuestionModel.findById(queId);

    if (!existid) {
      throw new ApiError(404, "Question not found you can't update ");
    }
    const updateQue = await QuestionModel.findByIdAndUpdate(
      queId,
      { $set: req.body },
      { new: true, runValidators: true },
    );
    res.status(200).json({
      message: "question update succesfully",
      updateQue,
    });
  } catch (err) {
    next(err);
  }
}
async function deleteQuestionById(req, res, next) {
  try {
    const queId = req.params.queId;

    const deletedQuestion = await QuestionModel.findByIdAndDelete(queId);

    if (!deletedQuestion) {
      throw new ApiError(404, "Question not found");
    }

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully",
      deletedQuestion,
    });
  } catch (err) {
    next(err);
  }
}
async function getQuestionByday(req, res, next) {
  try {
    const day = Number(req.params.day);
    const que = await QuestionModel.find({
      day: day,
      isActive: true,
    });
    if (que.length === 0) {
      return res.status(200).json({
        sucess: true,
        message: "No active question available for this day",
        data: [],
      });
    }
    res.status(200).json({
      message: `this is your que for ${day} day`,
      data: que,
    });
  } catch (err) {
    next(err);
  }
}
async function filterQueByTopic(req, res, next) {
  try {
    const topic = req.query.topic;
    if (!topic) {
      return res.status(400).json({
        message: "topic is required!",
      });
    }
    const topicQue = await QuestionModel.find({
      topic: {
        $regex: `^${topic}$`,
        $options: "i",
      },
      isActive: true,
    });
    if (topicQue.length === 0) {
      return res.status(200).json({
        message: "no questions are realted to this topic",
      });
    }
    res.status(200).json({
      message: "get your question topic wise",
      topicQue,
    });
  } catch (err) {
    next(err);
  }
}
async function filterQueByDifficulty(req, res, next) {
  try {
    const difficulty = req.query.difficulty;

    if (!difficulty) {
      return res.status(400).json({
        success: false,
        message: "Difficulty is required",
      });
    }

    const validDifficulty = ["Easy", "Medium", "Hard"];

    if (!validDifficulty.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty. Use Easy, Medium or Hard",
      });
    }

    const questions = await QuestionModel.find({
      difficulty: difficulty,
      isActive: true,
    });

    return res.status(200).json({
      success: true,
      message:
        questions.length === 0
          ? "No questions found for this difficulty"
          : "Questions fetched successfully",
      data: questions,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadquestions,
  getAllQuestions,
  getQuestionById,
  updateQuestionbyId,
  deleteQuestionById,
  getQuestionByday,
  filterQueByTopic,
  filterQueByDifficulty,
};
