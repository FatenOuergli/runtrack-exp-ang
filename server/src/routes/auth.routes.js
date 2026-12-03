
const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');

const {
    authenticateToken
} = require('../middlewares/auth.middleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected route because it requries a valid JWT, thats why!
router.get('/me', authenticateToken, authController.getMe);

module.exports = router;
