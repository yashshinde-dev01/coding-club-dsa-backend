const UserModel = require("../models/user.models");
const ApiError = require("../utils/ApiError");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

async function registerUser(req, res, next) {
  try {
    const { username, email, password } = req.body;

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
      role: "user",
    });

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.SCERET_TOKEN,
      {
        expiresIn: "30d",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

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
    if (err.code === 11000) {
      return next(new ApiError(409, "Username or email already exists"));
    }

    return next(err);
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
    if (!user.password) {
      throw new ApiError(
        401,
        "This account uses Google login. Please sign in with Google or set a password.",
      );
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
        expiresIn: "30d",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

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
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "none",
    secure: true,
  });
  res.status(200).json({ message: "User Logout Sucessfully" });
}
async function getCurrentUser(req, res) {
  res.status(200).json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
    },
  });
}
async function handleAuth0Callback(req, res, session) {
  const profile = req.oidc.user;

  // Verify Auth0 identity
  if (!profile || !profile.sub) {
    throw new ApiError(401, "Invalid Google identity");
  }

  // Only accept verified email addresses
  if (!profile.email || profile.email_verified !== true) {
    throw new ApiError(403, "Please verify your Google email");
  }

  // Find existing Google account
  let user = await UserModel.findOne({
    auth0Id: profile.sub,
  });

  // Create a new MongoDB user if this is the first login
  if (!user) {
    const email = profile.email.toLowerCase().trim();

    // Never automatically link accounts using email alone
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      throw new ApiError(
        409,
        "An account with this email already exists. Please use the account-linking process."
      );
    }

    const baseUsername =
      email
        .split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "user";

    let username = baseUsername;
    let counter = 2;

    while (await UserModel.findOne({ username })) {
      username = `${baseUsername}${counter}`;
      counter++;
    }

    user = await UserModel.create({
      username,
      email,
      auth0Id: profile.sub,
      role: "user",
    });
  }

  // Generate our existing application JWT
  const token = jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.SCERET_TOKEN,
    {
      expiresIn: "30d",
    }
  );

  // Set the same cookie used by traditional login
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return session;
}


module.exports = { registerUser, LoginUser, logoutUser, getCurrentUser,handleAuth0Callback };
