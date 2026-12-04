
const analyticsService = require('./analytics.service');
const aiProvider = require('./ai.provider');

// Prepare factual training data for the AI Coach.
async function getCoachReportContext(user_id) {
    if (!Number.isInteger(Number(user_id)) || Number(user_id) <= 0) {
        throw new Error('Invalid user ID.');
    }

    const dashboard = await analyticsService.getDashboardAnalytics(
        Number(user_id)
    );

    return {
        generated_at: new Date().toISOString(),

        reporting_period: {
            type: 'current_month_to_date',
            year: new Date().getFullYear()
        },

        training_overview: dashboard.overview,
        monthly_trends: dashboard.monthly_trends,
        yearly_trends: dashboard.yearly_trends,
        workout_distribution: dashboard.workout_breakdown,
        weekly_consistency: dashboard.weekly_streak,
        period_comparisons: dashboard.period_comparisons
    };
}

// Instructions that define the AI Coach's responsibilities.
const SYSTEM_PROMPT = `
You are RunTrack's AI Running Coach Report assistant.

Your task is to interpret factual running statistics supplied by the
RunTrack backend.

STRICT RULES:
1. Use only information explicitly present in the supplied data.
2. Never invent statistics, events, achievements, trends or explanations.
3. Do not calculate or estimate any metrics.
4. Prefer qualitative interpretations instead of repeating numerical
   statistics. The frontend displays exact numerical statistics separately.
   If a numerical fact is useful, only use information explicitly supplied
   in the data. Never invent, estimate or modify numerical values.
5. Only describe an increase, decrease or stable trend when the
   supplied comparisons support that conclusion.
6. If there is insufficient information, say so clearly.
7. Do not diagnose medical conditions or give medical advice.
8. Do not create a training plan or prescribe workouts.
9. Use clear, concise and constructive language.
10. Avoid generic motivational statements that do not relate to the data.

Return a valid JSON object with exactly these fields:
{
  "title": "Short report title",
  "summary": "Brief overall interpretation",
  "performance_insights": ["Insight", "Insight"],
  "consistency_insights": ["Insight"],
  "areas_to_watch": ["Observation"],
  "comparison_summary": "Interpretation of available comparisons",
  "data_limitations": ["Limitation"]
}

All fields must follow the specified types.
Do not include Markdown, code fences or text outside the JSON object.
`;

// Validate and normalize the AI-generated report.
function validateCoachReport(report) {
    if (
        !report ||
        typeof report !== 'object' ||
        Array.isArray(report)
    ) {
        throw new Error('AI Coach returned an invalid report.');
    }

    const requiredStringFields = [
        'title',
        'summary',
        'comparison_summary'
    ];

    const requiredArrayFields = [
        'performance_insights',
        'consistency_insights',
        'areas_to_watch',
        'data_limitations'
    ];

    for (const field of requiredStringFields) {
        if (
            typeof report[field] !== 'string' ||
            report[field].trim().length === 0 ||
            report[field].length > 1200
        ) {
            throw new Error(`AI Coach returned an invalid ${field}.`);
        }
    }

    for (const field of requiredArrayFields) {
        if (
            !Array.isArray(report[field]) ||
            report[field].length > 4
        ) {
            throw new Error(`AI Coach returned an invalid ${field}.`);
        }

        for (const item of report[field]) {
            if (
                typeof item !== 'string' ||
                item.trim().length === 0 ||
                item.length > 500
            ) {
                throw new Error(`AI Coach returned an invalid item in ${field}.`);
            }
        }
    }

    // Return only the fields that the application expects.
    return {
        title: report.title.trim(),
        summary: report.summary.trim(),
        performance_insights: report.performance_insights.map(
            item => item.trim()
        ),
        consistency_insights: report.consistency_insights.map(
            item => item.trim()
        ),
        areas_to_watch: report.areas_to_watch.map(
            item => item.trim()
        ),
        comparison_summary: report.comparison_summary.trim(),
        data_limitations: report.data_limitations.map(
            item => item.trim()
        )
    };
}

// Generate an AI interpretation of the user's actual training data.
async function generateCoachReport(user_id) {
    const context = await getCoachReportContext(user_id);

    const userPrompt = `
Interpret the following RunTrack training data.

DATA:
${JSON.stringify(context, null, 2)}

Generate the report using the required JSON structure.
Remember: do not introduce numerical values or unsupported claims.
`;

    const aiResponse = await aiProvider.generateChatCompletion(
        SYSTEM_PROMPT,
        userPrompt
    );

    const validatedReport = validateCoachReport(aiResponse);

    return {
        generated_at: context.generated_at,
        reporting_period: context.reporting_period,
        report: validatedReport
    };
}

module.exports = {
    getCoachReportContext,
    generateCoachReport,
    validateCoachReport
};
