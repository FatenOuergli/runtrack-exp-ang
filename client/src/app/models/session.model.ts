
export type RunType =
  | 'easy'
  | 'recovery'
  | 'long_run'
  | 'interval_training';

export interface RunningSession {
  id: number;
  user_id: number;
  run_date: string;
  distance_km: number;
  duration_seconds: number;
  avg_pace_sec_per_km: number;
  run_type: RunType;
  notes: string | null;
  created_at?: string;
}

export interface CreateSessionRequest {
  run_date: string;
  distance_km: number;
  duration_seconds: number;
  run_type: RunType;
  notes?: string;
}

export interface UpdateSessionRequest extends CreateSessionRequest {}

export interface SessionsResponse {
  success: boolean;
  data: {
    sessions: RunningSession[];
  };
}

export interface SessionResponse {
  success: boolean;
  message?: string;
  data: {
    session: RunningSession;
  };
}

export interface DeleteSessionResponse {
  success: boolean;
  message: string;
}
