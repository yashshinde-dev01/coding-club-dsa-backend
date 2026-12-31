const mongoose = require("mongoose");

const UserModel = require("../models/user.models");
const ProgressModel = require("../models/progress.models");
const QuestionModel = require("../models/questions.models");

async function getDashboardStats(req, res, next) {
  try {
    const totalRegisteredStudents = await UserModel.countDocuments({
      role: "user",
    });

    const studentsStartedSheet = await ProgressModel.distinct("userId", {
      status: "solved",
      countedInProgress: true,
    });

    return res.status(200).json({
      message: "Dashboard statistics fetched successfully",
      data: {
        totalRegisteredStudents,
        studentsStartedSheet: studentsStartedSheet.length,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Search students by username or email
async function getStudents(req, res, next) {
  try {
    const search = String(req.query.search || "").trim();

    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const filter = {
      role: "user",
    };

    if (search) {
      filter.$or = [
        { username: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const students = await UserModel.find(filter)
      .select("username email coins createdAt")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      message: "Students fetched successfully",
      data: {
        count: students.length,
        students,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Get individual student progress
async function getStudentProgress(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid student ID.",
      });
    }

    const student = await UserModel.findOne({
      _id: id,
      role: "user",
    }).select("username email coins createdAt");

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    const progressRecords = await ProgressModel.find({
      userId: id,
      status: "solved",
    }).populate({
      path: "questionId",
      select: "title day questionType difficulty topic problemLink isActive",
    });

    const compulsoryRecords = progressRecords.filter(
      (record) =>
        record.countedInProgress === true &&
        record.questionId?.questionType === "compulsory"
    );

    const optionalRecords = progressRecords.filter(
      (record) =>
        record.countedInProgress === false &&
        record.questionId?.questionType === "optional"
    );

    const completedDays = new Set(
      compulsoryRecords.map((record) => record.questionId.day)
    );

    const dayProgress = Array.from({ length: 50 }, (_, index) => {
      const day = index + 1;

      const solvedRecord = compulsoryRecords.find(
        (record) => record.questionId.day === day
      );

      return {
        day,
        completed: completedDays.has(day),
        questionTitle: solvedRecord?.questionId?.title || null,
        solvedAt: solvedRecord?.solvedAt || null,
      };
    });

    const completedDaysCount = completedDays.size;

    const completionPercentage = Number(
      ((completedDaysCount / 50) * 100).toFixed(2)
    );

    return res.status(200).json({
      message: "Student progress fetched successfully",
      data: {
        student,
        totalDays: 50,
        completedDays: completedDaysCount,
        completionPercentage,
        compulsoryQuestionsSolved: compulsoryRecords.length,
        optionalQuestionsSolved: optionalRecords.length,
        dayProgress,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStats,
  getStudents,
  getStudentProgress,
};
