require('dotenv').config();

const app = require('./src/app.js');
const connectdb = require('./src/db/db.js');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await connectdb();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Server startup failed:', err.message);
        process.exit(1);
    }
}

startServer();
