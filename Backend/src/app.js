const express = require("express");
const CookieParser = require("cookie-parser");
const cors = require("cors");

const authrouter = require("../src/router/auth.route");
const { errorHandler } = require("../src/middlewares/error.middleware");
const questionrouter = require("../src/router/questions.route");
const progressrouter = require("../src/router/progess.route");
const { auth } = require("express-openid-connect");
const { handleAuth0Callback } = require("../src/controllers/auth.controllers");
const coinsrouter = require("../src/router/coins.route");
const revisionSheetRoutes = require("./router/revisionSheet.route.js");
const adminrouter = require("../src/router/admin.route");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://coding-club-dsa-frontend.vercel.app",
];

app.use(express.json());
app.use(CookieParser());

const auth0Config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.AUTH0_SESSION_SECRET,
  baseURL: process.env.AUTH0_BASE_URL,
  clientID: process.env.AUTH0_CLIENT_ID,
  clientSecret: process.env.AUTH0_CLIENT_SECRET,
  issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}`,
  afterCallback: handleAuth0Callback,
  routes: {
    login: false,
    logout: "/oauth/logout",
    callback: "/api/auth/callback",
  },
};

app.use(auth(auth0Config));

app.use((err, req, res, next) => {
  console.error("AUTH ERROR:", err);
  next(err);
});

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.get("/oauth/login", async (req, res, next) => {
  try {
    await res.oidc.login({
      returnTo: process.env.FRONTEND_URL,
      authorizationParams: {
        prompt: "select_account",
      },
    });
  } catch (error) {
    next(error);
  }
});
// app.get('/oauth/login', async (req, res, next) => {
//     try {
//         await res.oidc.login({
//             returnTo: process.env.FRONTEND_URL,
//             authorizationParams: {
// connection: 'google-oauth2',
//                 prompt: 'select_account',
//                 max_age: 0
//             }
//         });
//     } catch (error) {
//         next(error);
//     }
// });

app.use("/api/auth", authrouter);
app.use("/api/questions", questionrouter);
app.use("/api/progress", progressrouter);
app.use("/api/coins", coinsrouter);
app.use("/api/revision-sheet", revisionSheetRoutes);
app.use("/api/admin", adminrouter);

app.use(errorHandler);

module.exports = app;
