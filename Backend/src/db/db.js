const mongoose = require('mongoose');

async function connectdb() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('DB connected successfully');
    } catch (err) {
        console.error('Failed to connect with DB:', err.message);
        throw err;
    }
}

module.exports = connectdb;
