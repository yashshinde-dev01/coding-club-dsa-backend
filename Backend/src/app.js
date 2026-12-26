const express = require('express');
const CookieParser = require('cookie-parser');
const cors = require('cors');

const authrouter = require('../src/router/auth.route');
const { errorHandler } = require('../src/middlewares/error.middleware');
const questionrouter = require('../src/router/questions.route');
const progressrouter = require('../src/router/progess.route');

const app = express();

const allowedOrigins = [
    'http://localhost:5173',
    'https://coding-club-dsa-frontend.vercel.app'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json());
app.use(CookieParser());

app.use('/api/auth', authrouter);
app.use('/api/questions', questionrouter);
app.use('/api/progress', progressrouter);

app.use(errorHandler);

module.exports = app;
