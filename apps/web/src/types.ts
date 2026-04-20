import type { AnalyzeResponse, Environment, LogLevel, QueryFields } from "@clarity/shared";

export type TimePreset = "5m" | "15m" | "1h" | "24h";

export interface QueryFormState {
  environment: Environment;
  bucket: string;
  logLevel?: LogLevel;
  timePreset: TimePreset;
  oktaSession: string;
  queryFields: QueryFields;
  queryPreview: string;
}

export interface DashboardState {
  loading: boolean;
  error: string | null;
  data: AnalyzeResponse | null;
}
