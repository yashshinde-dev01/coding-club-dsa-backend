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
      trim: true,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },

    topic: {
      type: String,
      required: true,
      trim: true,
    },

    day: {
      type: Number,
      min: 1,
      max: 50,
      required: true,
      validate: {
        validator: Number.isInteger,
        message: "Day must be an integer",
      },
    },
    questionType: {
      type: String,
      enum: ["compulsory", "optional"],
      required: true,
    },

    platform: {
      type: String,
      enum: ["LeetCode", "GFG", "CodeStudio", "Other"],
      default: "LeetCode",
    },

    problemLink: {
      type: String,
      unique: true,
      trim: true,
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
  { timestamps: true },
);
questionSchema.index(
  { day: 1 },
  {
    unique: true,
    partialFilterExpression: {
      questionType: "compulsory",
      isActive: true,
    },
  },
);

const QuestionModel = mongoose.model("Question", questionSchema);

module.exports = QuestionModel;
