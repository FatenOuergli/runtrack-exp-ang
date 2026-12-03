
const sessionService = require('../services/session.service');

// POST /api/sessions
async function createSession(req, res) {
    try {
        const session = await sessionService.createSession(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: 'Running session created successfully.',
            data: { session }
        });
    } catch (error) {
        console.error('Create session error:', error.message);

        const isValidationError = [
            'Date, distance, duration and run type are required.',
            'Date must use YYYY-MM-DD format.',
            'Invalid running session date.',
            'Distance must be greater than 0 and at most 9999.99 km.',
            'Duration must be a positive number of seconds.',
            'Invalid running session type.',
            'Notes must be text.'
        ].includes(error.message);

        return res.status(isValidationError ? 400 : 500).json({
            success: false,
            message: isValidationError
                ? error.message
                : 'Unable to create running session.'
        });
    }
}

// GET /api/sessions
async function getAllSessions(req, res) {
    try {
        const sessions = await sessionService.getAllSessions(req.user.id);

        return res.status(200).json({
            success: true,
            data: { sessions }
        });
    } catch (error) {
        console.error('Get sessions error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve running sessions.'
        });
    }
}

// GET /api/sessions/:id
async function getSessionById(req, res) {
    try {
        const session = await sessionService.getSessionById(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: { session }
        });
    } catch (error) {
        if (error.message === 'Running session not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        console.error('Get session error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve running session.'
        });
    }
}

// PUT /api/sessions/:id
async function updateSession(req, res) {
    try {
        const session = await sessionService.updateSession(
            req.params.id,
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: 'Running session updated successfully.',
            data: { session }
        });
    } catch (error) {
        if (error.message === 'Running session not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        const isValidationError = [
            'Date, distance, duration and run type are required.',
            'Date must use YYYY-MM-DD format.',
            'Invalid running session date.',
            'Distance must be greater than 0 and at most 9999.99 km.',
            'Duration must be a positive number of seconds.',
            'Invalid running session type.',
            'Notes must be text.'
        ].includes(error.message);

        console.error('Update session error:', error.message);

        return res.status(isValidationError ? 400 : 500).json({
            success: false,
            message: isValidationError
                ? error.message
                : 'Unable to update running session.'
        });
    }
}

// DELETE /api/sessions/:id
async function deleteSession(req, res) {
    try {
        await sessionService.deleteSession(req.params.id, req.user.id);

        return res.status(200).json({
            success: true,
            message: 'Running session deleted successfully.'
        });
    } catch (error) {
        if (error.message === 'Running session not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        console.error('Delete session error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete running session.'
        });
    }
}

module.exports = {
    createSession,
    getAllSessions,
    getSessionById,
    updateSession,
    deleteSession
};
