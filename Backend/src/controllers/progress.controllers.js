const ProgressModel = require("../models/progress.models");
const QuestionModel = require("../models/questions.models");
const UserModel = require("../models/user.models");
const getCurrentDay = require("../utils/getCurrentDay");
const calculateStreak = require("../utils/calculateStreak");
const CoinTransactionModel = require("../models/CoinTransaction.models");
const mongoose = require("mongoose");


const ApiError = require("../utils/ApiError");

async function createprogess(req, res, next) {
  const session = await mongoose.startSession();

  try {
    const userId = req.user._id;
    const queid = req.params.id;

    const queExist = await QuestionModel.findById(queid);

    if (!queExist || !queExist.isActive) {
      throw new ApiError(404, "Question not exist");
    }

    const currentDay = getCurrentDay();

    if (queExist.day > currentDay) {
      throw new ApiError(403, "This question's day is not unlocked yet");
    }

    const isEligibleForCoins =
      queExist.questionType === "optional" &&
      queExist.day === currentDay;

    const rewardKey = isEligibleForCoins
      ? `${userId}_${queid}`
      : null;

    let progress;

    await session.withTransaction(async () => {
      // 1. Check whether this question is already solved
      const existingProgress = await ProgressModel.findOne({
        userId,
        questionId: queid,
      }).session(session);

      if (existingProgress) {
        throw new ApiError(409, "Question already solved");
      }

      // 2. Save question progress
      const createdProgress = await ProgressModel.create(
        [{
          userId,
          questionId: queid,
          status: "solved",
          countedInProgress: queExist.questionType === "compulsory",
        }],
        { session }
      );

      progress = createdProgress[0];

      // 3. Award coins only when eligible
      if (isEligibleForCoins) {
        const updatedUser = await UserModel.findByIdAndUpdate(
          userId,
          {
            $inc: { coins: 10 },
          },
          {
            new: true,
            session,
            runValidators: true,
          }
        );

        if (!updatedUser) {
          throw new ApiError(404, "User not found");
        }

        // 4. Save coin transaction history
        await CoinTransactionModel.create(
          [{
            user: userId,
            question: queid,
            amount: 10,
            type: "credit",
            reason: "Optional question solved on assigned day",
            rewardKey,
          }],
          { session }
        );
      }
    });

    return res.status(201).json({
      message: "Progress updated successfully",
      progress,
      coinsAwarded: isEligibleForCoins ? 10 : 0,
    });

  } catch (err) {
    if (err.code === 11000) {
      return next(new ApiError(409, "Question already solved"));
    }

    return next(err);

  } finally {
    await session.endSession();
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

    const { currentStreak, longestStreak } =
      calculateStreak(progress);

    const solvedCount = progress.length;
    const totalQuestions = 50;

    const percentage = Math.round(
      (solvedCount / totalQuestions) * 100
    );

    return res.status(200).json({
      message: "Progress fetched successfully",
      data: {
        solvedCount,
        totalQuestions,
        percentage,
        currentStreak,
        longestStreak,
        solvedQuestions: progress,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getOptionalProgress(req, res, next) {
  try {
    const userId = req.user._id;

    const progress = await ProgressModel.find({
      userId,
      status: "solved",
      countedInProgress: false,
    }).select("questionId");

    return res.status(200).json({
      message: "Optional progress fetched successfully",
      data: progress,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createprogess, getprogress ,getOptionalProgress};
