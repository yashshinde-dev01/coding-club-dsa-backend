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
      questionType,
      platform,
      problemLink,
    } = req.body;

    if (
      !title ||
      !description ||
      !difficulty ||
      !topic ||
      !problemLink ||
      !questionType ||
      !platform ||
      day === undefined ||
      day === null
    ) {
      throw new ApiError(400, "All fields are required");
    }
    if (questionType !== "compulsory" && questionType !== "optional") {
      throw new ApiError(400, "Invalid question Type");
    }
    if (!isValidUrl(problemLink)) {
      throw new ApiError(400, "Please provide a valid problem URL");
    }

    if (!Number.isInteger(Number(day)) || Number(day) < 1 || Number(day) > 50) {
      throw new ApiError(400, "Day must be an integer between 1 and 50");
    }
    const QueExist = await QuestionModel.findOne({ problemLink });

    if (QueExist) {
      throw new ApiError(409, "Question already exist");
    }

    const quedb = await QuestionModel.create({
      title: title,
      topic: topic,
      description: description,
      difficulty: difficulty,
      day: day,
      questionType: questionType,
      platform: platform,
      problemLink: problemLink,
    });
    res.status(201).json({
      message: "question created/upload scucessfully",
      quedb,
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(
        new ApiError(409, "A compulsory question already exists for this day"),
      );
    }

    next(err);
  }
}

async function getAllQuestions(req, res, next) {
  try {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    

    const startDate = new Date("2027-01-01T00:00:00Z");
    const currentDate = new Date(`${today}T00:00:00Z`);

    const daysElapsed = Math.floor(
      (currentDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const currentDay = Math.min(daysElapsed + 1, 50);

    const questions = await QuestionModel.find({
      isActive: true,
      day: { $lte: currentDay },
    });

    return res.status(200).json({
      success: true,
      message: "All accessible questions fetched successfully",
      questions,
    });
  } catch (err) {
    next(err);
  }
}

async function getQuestionById(req, res, next) {
  try {
    const queId = req.params.queId;

    const que = await QuestionModel.findById(queId);

    if (!que || !que.isActive) {
      throw new ApiError(404, "Question not found");
    }

    // Get today's date in Indian timezone
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());


    const startDate = new Date("2027-01-01T00:00:00Z");
    const currentDate = new Date(`${today}T00:00:00Z`);

    const daysElapsed = Math.floor(
      (currentDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const currentDay = Math.min(daysElapsed + 1, 50);

    if (que.day > currentDay) {
      throw new ApiError(403, "This question's day is not unlocked yet");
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

    if (!Number.isInteger(day) || day < 1 || day > 50) {
      throw new ApiError(400, "Invalid day number");
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    

    const startDate = new Date("2027-01-01T00:00:00Z");

    const currentDate = new Date(`${today}T00:00:00Z`);

    const daysElapsed = Math.floor(
      (currentDate - startDate) / (1000 * 60 * 60 * 24),
    );
    const currentDay = Math.min(daysElapsed + 1, 50);

    if (day > currentDay) {
      throw new ApiError(403, "This day is not unlocked yet");
    }

    const que = await QuestionModel.find({
      day: day,
      isActive: true,
    });
    if (que.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No active question available for this day",
        data: [],
      });
    }
    return res.status(200).json({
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

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const startDate = new Date("2027-01-01T00:00:00Z");
    const currentDate = new Date(`${today}T00:00:00Z`);

    const daysElapsed = Math.floor(
      (currentDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const currentDay = Math.min(daysElapsed + 1, 50);

    const topicQue = await QuestionModel.find({
      topic: {
        $regex: `^${topic}$`,
        $options: "i",
      },
      isActive: true,
      day: { $lte: currentDay },
    });

    return res.status(200).json({
      success: true,
      message:
        topicQue.length === 0
          ? "No questions are related to this topic"
          : "Questions fetched successfully",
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

    // Get current date in Indian timezone
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const startDate = new Date("2027-01-01T00:00:00Z");
    const currentDate = new Date(`${today}T00:00:00Z`);

    const daysElapsed = Math.floor(
      (currentDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const currentDay = Math.min(daysElapsed + 1, 50);

    // Fetch only unlocked questions
    const questions = await QuestionModel.find({
      difficulty: difficulty,
      isActive: true,
      day: { $lte: currentDay },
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
