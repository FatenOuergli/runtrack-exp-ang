
const coachService = require('../services/coach.service');

async function generateReport(req, res) {
    try {
        // The authenticated user's ID comes from the JWT middleware.
        const userId = req.user.id;

        const result = await coachService.generateCoachReport(userId);

        return res.status(200).json({
            success: true,
            message: 'AI Coach report generated successfully.',
            data: result
        });

    } catch (error) {
        console.error('AI Coach report error:', error.message);

        // Handle failures from the local AI provider.
        if (error.message === 'Ollama request timed out.') {
            return res.status(504).json({
                success: false,
                message: 'The AI Coach request timed out. Please try again.'
            });
        }

        if (
            error.message.includes('Cannot connect to Ollama') ||
            error.message.includes('Ollama returned HTTP')
        ) {
            return res.status(503).json({
                success: false,
                message: 'The AI Coach service is currently unavailable.'
            });
        }

        if (error.message.includes('AI Coach returned')) {
            return res.status(502).json({
                success: false,
                message: 'The AI Coach returned an invalid report. Please try again.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to generate the AI Coach report.'
        });
    }
}

module.exports = {
    generateReport
};
