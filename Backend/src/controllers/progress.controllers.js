const ProgressModel = require("../models/progress.models");
const QuestionModel = require("../models/questions.models");

const ApiError = require("../utils/ApiError");

async function createprogess(req, res, next) {
  try {
    const userId = req.user._id;
    const queid = req.params.id;

    const queExist = await QuestionModel.findById(queid);

    if (!queExist || !queExist.isActive) {
      throw new ApiError(404, "Question not exist");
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

    if (queExist.day > currentDay) {
      throw new ApiError(403, "This question's day is not unlocked yet");
    }

    if (queExist.questionType !== "compulsory") {
      throw new ApiError(
        403,
        "Optional questions do not count toward progress",
      );
    }

    const queExisInprogess = await ProgressModel.findOne({
      userId,
      questionId: queid,
    });

    if (queExisInprogess) {
      return res.status(409).json({
        message: "Question already solved",
      });
    }

    const progress = await ProgressModel.create({
      userId,
      questionId: queid,
      status: "solved",
      countedInProgress: true,
    });

    return res.status(201).json({
      message: "Progress updated successfully",
      progress,
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(new ApiError(409, "Question already solved"));
    }

    return next(err);
  }
}

async function getprogress(req, res, next) {
  try {
    const userId = req.user._id;

    const progress = await ProgressModel.find({
      userId,
      status: "solved",
      countedInProgress: true,
    }).populate("questionId", "title difficulty topic day");

    const solvedCount = progress.length;
    const totalQuestions = 50;

    const percentage = Math.round((solvedCount / totalQuestions) * 100);

    return res.status(200).json({
      message: "Progress fetched successfully",
      data: {
        solvedCount,
        totalQuestions,
        percentage,
        solvedQuestions: progress,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createprogess, getprogress };
