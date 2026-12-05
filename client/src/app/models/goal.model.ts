
export type GoalPeriodType = 'monthly' | 'yearly' | 'custom';

export type GoalStatus = 'active' | 'completed' | 'expired';

export interface Goal {
  id: number;
  user_id: number;
  title: string;
  target_distance_km: number;
  current_distance_km: number;
  progress_percentage: number;
  period_type: GoalPeriodType;
  start_date: string;
  end_date: string;
  status: GoalStatus;
  created_at?: string;
}

export interface CreateGoalRequest {
  title: string;
  target_distance_km: number;
  period_type: GoalPeriodType;
  start_date: string;
  end_date: string;
}

export interface UpdateGoalRequest extends CreateGoalRequest {}

export interface GoalsResponse {
  data: Goal[];
}

export interface GoalResponse {
  message?: string;
  data: Goal;
}

export interface GoalActionResponse {
  message: string;
}
