const UserModel = require("../models/user.models");
const ApiError = require("../utils/ApiError");
const CoinTransactionModel = require("../models/CoinTransaction.models");

async function getCoinBalance(req, res, next) {
  try {
    const userId = req.user._id;

    const user = await UserModel.findById(userId).select("coins");

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return res.status(200).json({
      message: "Coin balance fetched successfully",
      coins: user.coins,
    });
  } catch (err) {
    return next(err);
  }
}
async function getCoinHistory(req, res, next) {
  try {
    const userId = req.user._id;

    const transactions = await CoinTransactionModel.find({
      user: userId,
    })
      .populate("question", "title difficulty topic day")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Coin history fetched successfully",
      transactions,
    });
  } catch (err) {
    return next(err);
  }
}
module.exports = { getCoinBalance,getCoinHistory };