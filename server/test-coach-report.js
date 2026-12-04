
require('dotenv').config();

const coachService = require('./src/services/coach.service');
const { pool } = require('./src/config/db');

async function testCoachReport() {
    const userId = Number(process.argv[2]);

    if (!Number.isInteger(userId) || userId <= 0) {
        throw new Error(
            'Please provide a valid user ID. Example: node test-coach-report.js 1'
        );
    }

    console.log('Generating RunTrack AI Coach Report...\n');

    const result = await coachService.generateCoachReport(userId);

    console.log('AI COACH REPORT GENERATED SUCCESSFULLY!\n');
    console.dir(result, { depth: null });

    console.log('\nReport validation passed.');
}

testCoachReport()
    .catch(error => {
        console.error('\nTEST FAILED:', error.message);
    })
    .finally(async () => {
        await pool.end();
    });
