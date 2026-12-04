const achievementRepository = require('../repositories/achievement.repository');

// Evaluate whether a user qualifies for a badge.
function hasMetCriteria(badge, stats) {
    const threshold = Number(badge.threshold_value);

    switch (badge.criteria_type) {
        case 'total_runs':
            return Number(stats.total_sessions) >= threshold;

        case 'total_distance':
            return Number(stats.total_distance_km) >= threshold;

        case 'single_run_distance':
            return Number(stats.longest_single_run_km) >= threshold;

        case 'streak_months':
            return Number(stats.consecutive_active_months) >= threshold;

        default:
            return false;
    }
}

// Calculate the longest sequence of consecutive active calendar months.
function calculateMonthlyStreak(activeMonths) {
    if (!activeMonths.length) return 0;

    let longestStreak = 1;
    let currentStreak = 1;

    for (let i = 1; i < activeMonths.length; i++) {
        const previous = activeMonths[i - 1];
        const current = activeMonths[i];

        const previousIndex =
            Number(previous.active_year) * 12 +
            Number(previous.active_month);

        const currentIndex =
            Number(current.active_year) * 12 +
            Number(current.active_month);

        if (currentIndex === previousIndex + 1) {
            currentStreak++;
        } else {
            currentStreak = 1;
        }

        longestStreak = Math.max(longestStreak, currentStreak);
    }

    return longestStreak;
}

// Retrieve all achievement statistics for a user.
async function getAchievementStats(user_id) {
    const [stats, activeMonths] = await Promise.all([
        achievementRepository.getUserAchievementStats(user_id),
        achievementRepository.getActiveMonths(user_id)
    ]);

    return {
        total_sessions: Number(stats.total_sessions) || 0,
        total_distance_km: Number(stats.total_distance_km) || 0,
        longest_single_run_km: Number(stats.longest_single_run_km) || 0,
        consecutive_active_months: calculateMonthlyStreak(activeMonths)
    };
}

// Evaluate and award newly unlocked badges.
async function evaluateAchievements(user_id) {
    const [badges, earnedBadges, stats] = await Promise.all([
        achievementRepository.findAllBadges(),
        achievementRepository.findEarnedBadges(user_id),
        getAchievementStats(user_id)
    ]);

    const earnedBadgeIds = new Set(
        earnedBadges.map(badge => Number(badge.id))
    );

    const newlyUnlocked = [];

    for (const badge of badges) {
        if (earnedBadgeIds.has(Number(badge.id))) {
            continue;
        }

        if (hasMetCriteria(badge, stats)) {
            const wasAwarded = await achievementRepository.awardBadge(
                user_id,
                badge.id
            );

            if (wasAwarded) {
                newlyUnlocked.push(badge);
            }
        }
    }

    return {
        newly_unlocked: newlyUnlocked,
        stats,
        achievements: await achievementRepository.findEarnedBadges(user_id)
    };
}

// Retrieve the user's achievements without awarding new ones.
async function getUserAchievements(user_id) {
    const [badges, earnedBadges, stats] = await Promise.all([
        achievementRepository.findAllBadges(),
        achievementRepository.findEarnedBadges(user_id),
        getAchievementStats(user_id)
    ]);

    const earnedIds = new Set(
        earnedBadges.map(badge => Number(badge.id))
    );

    const availableAchievements = badges.map(badge => ({
        ...badge,
        unlocked: earnedIds.has(Number(badge.id))
    }));

    return {
        stats,
        earned: earnedBadges,
        available: availableAchievements
    };
}

module.exports = {
    evaluateAchievements,
    getUserAchievements,
    getAchievementStats,
    calculateMonthlyStreak,
    hasMetCriteria
};