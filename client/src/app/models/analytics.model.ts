export interface AnalyticsStats {
  total_sessions: number;
  total_distance_km: number;
  total_duration_seconds: number;
  average_pace_sec_per_km: number;
}

export interface MonthlyTrend extends AnalyticsStats {
  month_number: number;
  month_name: string;
}

export interface YearlyTrend extends AnalyticsStats {
  year: number;
}

export interface WorkoutBreakdown extends AnalyticsStats {
  run_type: 'easy' | 'recovery' | 'long_run' | 'interval_training';
}

export interface WeeklyStreak {
  current_streak: number;
  current_week_active: boolean;
  last_active_week: string | null;
  current_week_start: string;
}

export interface DashboardAnalytics {
  overview: AnalyticsStats;
  monthly_trends: MonthlyTrend[];
  yearly_trends: YearlyTrend[];
  workout_breakdown: WorkoutBreakdown[];
  weekly_streak: WeeklyStreak;
  period_comparisons: Record<string, unknown>;
}

export interface DashboardAnalyticsResponse {
  data: DashboardAnalytics;
}
export interface MonthlyTrendsResponse {
  data: {
    year: number;
    months: MonthlyTrend[];
  };
}

export interface YearlyTrendsResponse {
  data: YearlyTrend[];
}

export interface WorkoutBreakdownResponse {
  data: WorkoutBreakdown[];
}