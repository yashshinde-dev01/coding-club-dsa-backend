
const mongoose=require('mongoose')

const progressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },

        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            required: true
        },

        status: {
            type: String,
            enum: ["solved"],
            default: "solved"
        },

        solvedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate progress records for the same user and question
progressSchema.index(
    { userId: 1, questionId: 1 },
    { unique: true }
);

const ProgressModel = mongoose.model("Progress", progressSchema);

module.exports= ProgressModel;
