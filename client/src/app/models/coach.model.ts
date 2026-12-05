export interface CoachReport {
  title: string;
  summary: string;
  performance_insights: string[];
  consistency_insights: string[];
  areas_to_watch: string[];
  comparison_summary: string;
  data_limitations: string[];
}

export interface CoachReportingPeriod {
  type: string;
  year: number;
}

export interface CoachReportData {
  generated_at: string;
  reporting_period: CoachReportingPeriod;
  report: CoachReport;
}

export interface CoachReportResponse {
  success: boolean;
  message: string;
  data: CoachReportData;
}

export interface CoachErrorResponse {
  success: false;
  message: string;
}