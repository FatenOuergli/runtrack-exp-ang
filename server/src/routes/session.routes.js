
const express = require('express');
const router = express.Router();

const sessionController = require('../controllers/session.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

// All session routes require authentication
router.use(authenticateToken);

// Create a session
router.post('/', sessionController.createSession);

// Retrieve all sessions belonging to the authenticated user
router.get('/', sessionController.getAllSessions);

// Retrieve one session
router.get('/:id', sessionController.getSessionById);

// Update a session
router.put('/:id', sessionController.updateSession);

// Delete a session
router.delete('/:id', sessionController.deleteSession);

module.exports = router;
