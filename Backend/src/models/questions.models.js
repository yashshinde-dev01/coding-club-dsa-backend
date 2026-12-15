const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },

    topic: {
      type: String,
      required: true,
    },

    day: {
      type: Number,
      required: true,
    },

    platform: {
      type: String,
      enum: ["LeetCode", "GFG", "CodeStudio", "Other"],
      default: "LeetCode",
    },

    problemLink: {
      type: String,
      required: true,
    },

    solutionLink: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const QuestionModel = mongoose.model("Question", questionSchema);

module.exports = QuestionModel;