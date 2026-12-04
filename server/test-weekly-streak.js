
const assert = require('assert');

const { getMondayOfWeek } =
    require('./src/services/analytics.service');

function dateKey(date) {
    return date.toISOString().slice(0, 10);
}

// December 4, 2026 is a Friday.
const currentWeek = getMondayOfWeek(
    new Date(2026, 11, 4)
);

assert.strictEqual(dateKey(currentWeek), '2026-11-30');

// December 7, 2026 is a Monday.
const nextWeek = getMondayOfWeek(
    new Date(2026, 11, 7)
);

assert.strictEqual(dateKey(nextWeek), '2026-12-07');

console.log('Weekly date calculation tests passed!');
