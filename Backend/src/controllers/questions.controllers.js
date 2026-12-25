const QuestionModel = require("../models/questions.models");
const ApiError = require("../utils/ApiError");
const getCurrentDay = require("../utils/getCurrentDay");
const validateObjectId = require("../utils/validateObjectId");

function isValidUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
} // this makes regex treat those special charcter ko normal charcter text mai covert karata hai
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

    const cleanTitle = title?.trim();
    const cleanDescription = description?.trim();
    const cleanTopic = topic?.trim();
    const cleanPlatform = platform?.trim();
    const cleanProblemLink = problemLink?.trim();

    if (
      !cleanTitle ||
      !cleanDescription ||
      !difficulty ||
      !cleanTopic ||
      !cleanProblemLink ||
      !questionType ||
      !cleanPlatform ||
      day === undefined ||
      day === null
    ) {
      throw new ApiError(400, "All fields are required");
    }

    const validDifficulty = ["Easy", "Medium", "Hard"];

    if (!validDifficulty.includes(difficulty)) {
      throw new ApiError(400, "Invalid difficulty");
    }

    const validPlatforms = ["LeetCode", "GFG", "CodeStudio", "Other"];

    if (!validPlatforms.includes(cleanPlatform)) {
      throw new ApiError(400, "Invalid platform");
    }

    if (!["compulsory", "optional"].includes(questionType)) {
      throw new ApiError(400, "Invalid question type");
    }

    if (!isValidUrl(cleanProblemLink)) {
      throw new ApiError(400, "Please provide a valid problem URL");
    }

    if (!Number.isInteger(Number(day)) || Number(day) < 1 || Number(day) > 50) {
      throw new ApiError(400, "Day must be an integer between 1 and 50");
    }

    const queExist = await QuestionModel.findOne({
      problemLink: cleanProblemLink,
    });

    if (queExist) {
      throw new ApiError(409, "Question already exists");
    }

    const quedb = await QuestionModel.create({
      title: cleanTitle,
      description: cleanDescription,
      difficulty,
      topic: cleanTopic,
      day: Number(day),
      questionType,
      platform: cleanPlatform,
      problemLink: cleanProblemLink,
    });

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: quedb,
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(
        new ApiError(409, "Duplicate question: this value already exists"),
      );
    }

    next(err);
  }
}

async function getAllQuestions(req, res, next) {
  try {
    const currentDay = getCurrentDay();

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
async function getRoadmapStatus(req, res, next) {
  try {
    const currentDay = getCurrentDay();

    return res.status(200).json({
      success: true,
      currentDay,
      totalDays: 50,
    });
  } catch (err) {
    next(err);
  }
}

async function getQuestionById(req, res, next) {
  try {
    const queId = req.params.queId;
    if (!validateObjectId(queId)) {
      throw new ApiError(400, "invalid question Id");
    }
    const que = await QuestionModel.findById(queId);

    if (!que || !que.isActive) {
      throw new ApiError(404, "Question not found");
    }

    // Get today's date in Indian timezone
    const currentDay = getCurrentDay();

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

    if (!validateObjectId(queId)) {
      throw new ApiError(400, "invalid question Id");
    }

    const allowedFields = [
      "title",
      "description",
      "difficulty",
      "topic",
      "day",
      "questionType",
      "platform",
      "problemLink",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new ApiError(400, "No valid fields provided for update");
    }

    const updateQue = await QuestionModel.findByIdAndUpdate(
      queId,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!updateQue) {
      throw new ApiError(404, "Question not found");
    }

    return res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: updateQue,
    });
  } catch (err) {
    next(err);
  }
}
async function deleteQuestionById(req, res, next) {
  try {
    const queId = req.params.queId;

    if (!validateObjectId(queId)) {
      throw new ApiError(400, "invalid question Id");
    }

    const deletedQuestion = await QuestionModel.findByIdAndUpdate(
      queId,
      { $set: { isActive: false } },
      { new: true },
    );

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

    const currentDay = getCurrentDay();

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
    const topic = req.query.topic?.trim();

    if (!topic) {
      return res.status(400).json({
        message: "topic is required!",
      });
    }

    const currentDay = getCurrentDay();

    const topicQue = await QuestionModel.find({
      topic: {
        $regex: `^${escapeRegex(topic)}$`,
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
    const difficulty = req.query.difficulty?.trim();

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

    const currentDay = getCurrentDay();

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
  getRoadmapStatus
};
