const RevisionSheetModel = require("../models/RevisionSheet");
const QuestionModel = require("../models/questions.models");
const ApiError = require("../utils/ApiError");

async function addToRevisionSheet(req, res, next) {
  try {
   
    const userId = req.user._id;

   
    const questionId = req.params.questionId;

    
    const question = await QuestionModel.findById(questionId);

    if (!question || !question.isActive) {
      throw new ApiError(404, "Question not found");
    }

    
    const existingBookmark = await RevisionSheetModel.findOne({
      user: userId,
      question: questionId,
    });

    if (existingBookmark) {
      throw new ApiError(409, "Question already bookmarked");
    }

   
    const bookmark = await RevisionSheetModel.create({
      user: userId,
      question: questionId,
    });

    return res.status(201).json({
      message: "Question added to Revision Sheet successfully",
      data: bookmark,
    });

  } catch (err) {
    if (err.code === 11000) {
      return next(
        new ApiError(409, "Question already bookmarked")
      );
    }

    return next(err);
  }
}

async function getRevisionSheet(req, res, next) {
  try {
    
    const userId = req.user._id;

    
    const revisionSheet = await RevisionSheetModel.find({
      user: userId,
    })
      .populate({
        path: "question",
        match: { isActive: true },
        select: "title difficulty topic day questionType platform problemLink",
      });

    //  Remove bookmarks whose questions are inactive
    const activeQuestions = revisionSheet.filter(
      (bookmark) => bookmark.question !== null
    );

    return res.status(200).json({
      message: "Revision Sheet fetched successfully",
      data: activeQuestions,
    });

  } catch (err) {
    return next(err);
  }
}

async function removeFromRevisionSheet(req, res, next) {
  try {
    const userId = req.user._id;

    
    const questionId = req.params.questionId;

    
    const bookmark = await RevisionSheetModel.findOneAndDelete({
      user: userId,
      question: questionId,
    });

    if (!bookmark) {
      throw new ApiError(404, "Bookmark not found");
    }

    return res.status(200).json({
      message: "Question removed from Revision Sheet successfully",
    });

  } catch (err) {
    return next(err);
  }
}
 


module.exports = { addToRevisionSheet,getRevisionSheet,removeFromRevisionSheet };
