const UserModel = require("../models/user.models");
const ApiError = require("../utils/ApiError");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

async function registerUser(req, res, next) {
  try {
    const { username, email, password, role = "user" } = req.body;

    if (!username || !email || !password) {
      throw new ApiError(400, "All fields are required");
    }

    const UserExist = await UserModel.findOne({
      $or: [{ username }, { email }],
    });
    if (UserExist) {
      throw new ApiError(409, "Username or Email already exists");
    }
    
    const hash = await bcrypt.hash(password, 11);
    const user = await UserModel.create({
      username,
      email,
      password: hash,
      role,
    });

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.SCERET_TOKEN,
      {
        expiresIn:"30d",
      }
    );

    res.cookie("token", token);

    res.status(201).json({
      message: "user created succesfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}
async function LoginUser(req, res, next) {
  try {
    const { username, email, password } = req.body;

    const user = await UserModel.findOne({
      $or: [{ username }, { email }],
    });

    if (!user) {
      throw new ApiError(401, "Invalid credential");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid credetials");
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.SCERET_TOKEN,
      {
        expiresIn:"30d",
      }
    );

    res.cookie("token", token);

    res.status(200).json({
      message: "user LogeedIn successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}
async function logoutUser(req, res) {
  res.clearCookie("token");
  res.status(200).json({ message: "User Logout Sucessfully" });
}

module.exports = { registerUser, LoginUser, logoutUser };
