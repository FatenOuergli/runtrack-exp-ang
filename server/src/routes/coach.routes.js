
const express = require('express');

const router = express.Router();

const { authenticateToken } = require('../middlewares/auth.middleware');
const { generateReport } = require('../controllers/coach.controller');

// Every Coach endpoint requires authentication.
router.use(authenticateToken);

// Generate an AI Coach report.
router.post('/report', generateReport);

module.exports = router;
