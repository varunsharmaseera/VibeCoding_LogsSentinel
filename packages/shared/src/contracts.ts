export type Environment = "prod" | "staging" | "dev";
export type LogLevel = "TRACE" | "DEBUG" | "INFO" | "WARN" | "ERROR" | "FATAL" | "CRITICAL";

export interface AbsoluteTimeRange {
  from: string;
  to: string;
}

export interface QueryFields {
  containerName?: string;
  serviceName?: string;
  appLabel?: string;
  exception?: string;
  message?: string;
  traceId?: string;
  spanId?: string;
  mdcTraceId?: string;
  mdcSpanId?: string;
  log?: string;
  timestamp?: string;
}

export interface AnalyzeRequest {
  environment: Environment;
  bucket: string;
  logLevel?: LogLevel;
  timeRange: AbsoluteTimeRange;
  oktaSession: string;
  queryFields: QueryFields;
  builtQuery: string;
}

export interface RawLog {
  id: string;
  timestamp: string;
  level: string;
  message: string;
  serviceName: string;
  containerName?: string;
  appLabel?: string;
  exception?: string;
  log?: string;
  spanId?: string;
  mdcSpanId?: string;
  traceId?: string;
  mdcTraceId?: string;
}

export interface AnalyzedRow {
  id: string;
  uaeTime: string;
  sourceTimestamp?: string;
  level: string;
  serviceName: string;
  containerName?: string;
  appLabel?: string;
  exception?: string;
  message?: string;
  log?: string;
  traceId?: string;
  spanId?: string;
  mdcTraceId?: string;
  mdcSpanId?: string;
  pmFriendlyMeaning: string;
  potentialRootCause: string;
  grafanaLink: string;
}

export interface AnalyzeResponse {
  rows: AnalyzedRow[];
  generatedAt: string;
  total: number;
}
