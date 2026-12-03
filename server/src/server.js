// server/src/server.js
//this file starts express and tests the database connection

require('dotenv').config();

const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = process.env.PORT || 3000;

async function startServer() {
    const connected = await testConnection();

    if (!connected) {
        console.error('Server startup aborted: database unavailable.');
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`RunTrack API running at http://localhost:${PORT}`);
    });
}

startServer();
