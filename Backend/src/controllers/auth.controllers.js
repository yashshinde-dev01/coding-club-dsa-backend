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

  // 1. Verify Auth0 identity
  if (!profile || !profile.sub) {
    throw new ApiError(401, "Invalid Google identity");
  }

  // 2. Accept only verified email addresses
  if (!profile.email || profile.email_verified !== true) {
    throw new ApiError(403, "Please verify your Google email");
  }

  // 3. Normalize email
  const email = profile.email.toLowerCase().trim();

  // 4. First check whether this Google identity
  // is already linked to an account
  let user = await UserModel.findOne({
    auth0Id: profile.sub,
  });

  if (!user) {
    // Case-insensitive email lookup
    const escapedEmail = email.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const existingUser = await UserModel.findOne({
      email: {
        $regex: `^${escapedEmail}$`,
        $options: "i",
      },
    });

    if (existingUser) {
      // Never overwrite a different linked identity
      if (
        existingUser.auth0Id &&
        existingUser.auth0Id !== profile.sub
      ) {
        throw new ApiError(
          409,
          "This account is already linked to another Google identity."
        );
      }

      // 5. Link Google identity to existing account
      // Only update auth0Id. Preserve all other fields.
      user = await UserModel.findOneAndUpdate(
        {
          _id: existingUser._id,
          $or: [
            { auth0Id: { $exists: false } },
            { auth0Id: null },
            { auth0Id: "" },
          ],
        },
        {
          $set: {
            auth0Id: profile.sub,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

      // Handle a simultaneous login/link request
      if (!user) {
        user = await UserModel.findOne({
          auth0Id: profile.sub,
        });

        if (!user) {
          throw new ApiError(
            409,
            "Account linking conflict. Please try again."
          );
        }
      }
    } else {
      // 6. No existing account: create a new student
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
  }

  // 7. Generate existing application JWT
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

  // 8. Set existing authentication cookie
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return session;
}



module.exports = { registerUser, LoginUser, logoutUser, getCurrentUser,handleAuth0Callback };
