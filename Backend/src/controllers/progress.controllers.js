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

    const queExisInprogess = await ProgressModel.findOne({
      userId: userId,
      questionId: queid,
    });

    if (queExisInprogess) {
      return res.status(409).json({
        message: "Question already solved",
      });
    }
    const progress = await ProgressModel.create({
      userId: userId,
      questionId: queid,
      status: "solved",
    });
    res.status(201).json({
      message: "progress update sucessfully",
      progress,
    });
  } catch (err) {
    if (err.code === 11000) {
      // this is mongodb duplicate key error
      return next(new ApiError(409, "Question Already solved"));
    }

    return next(err);
  }
}
async function getprogress(req, res, next) {
  try {
    const userId = req.user._id;

    const progress = await ProgressModel.find({ userId })
      .populate("questionId", "title difficulty topic")
      .lean();

    res.status(200).json({
      messsage: "all progress fetched succesfully ",
      progress,
    });
  } catch (err) {
    next(err);
  }
}
module.exports = { createprogess, getprogress };
