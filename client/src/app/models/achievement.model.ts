
export type AchievementCriteria =
  | 'total_runs'
  | 'total_distance'
  | 'single_run_distance'
  | 'streak_months';

export interface AchievementStats {
  total_sessions: number;
  total_distance_km: number;
  longest_single_run_km: number;
  consecutive_active_months: number;
}

export interface Achievement {
  id: number;
  code: string;
  name: string;
  description: string;
  criteria_type: AchievementCriteria;
  threshold_value: number | string;
  icon_name: string;
  unlocked: boolean;
  unlocked_at?: string;
}

export interface AchievementsData {
  stats: AchievementStats;
  earned: Achievement[];
  available: Achievement[];
}

export interface AchievementsResponse {
  data: AchievementsData;
}

export interface EvaluateAchievementsResponse {
  message: string;
  data: {
    newly_unlocked: Achievement[];
    stats: AchievementStats;
    achievements: Achievement[];
  };
}
