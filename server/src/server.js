// server/src/server.js
require('dotenv').config();
const app = require('./app');

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`RunTrack API running on http://localhost:${port}`);
});