
const mongoose = require("mongoose");

const revisionSheetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate bookmarks by the same student
revisionSheetSchema.index(
  { user: 1, question: 1 },
  { unique: true }
);

const RevisionSheetModel = mongoose.model(
  "RevisionSheet",
  revisionSheetSchema
);

module.exports = RevisionSheetModel;
