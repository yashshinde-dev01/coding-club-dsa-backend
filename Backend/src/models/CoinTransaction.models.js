const mongoose = require("mongoose");

const coinTransactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },

        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            default: null,
        },

        amount: {
            type: Number,
            required: true,
            min: 1,
        },

        type: {
            type: String,
            enum: ["credit", "debit"],
            required: true,
        },

        reason: {
            type: String,
            required: true,
            trim: true,
        },

        rewardKey: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

coinTransactionSchema.index(
    { rewardKey: 1 },
    {
        unique: true,
        partialFilterExpression: {
            rewardKey: { $type: "string" }
        }
    }
);

module.exports = mongoose.model("CoinTransaction", coinTransactionSchema);