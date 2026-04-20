import type { AnalyzeRequest, RawLog } from "@clarity/shared";
import { resolveGrafanaConfig } from "./grafanaConfig.js";

export function toEpochMsFromUaeString(value: string): number {
  return new Date(`${value.replace(" ", "T")}+04:00`).getTime();
}

function parseFrames(payload: unknown): Array<Record<string, unknown>> {
  const data = payload as {
    results?: {
      A?: {
        frames?: Array<{
          schema?: { fields?: Array<{ name?: string }> };
          data?: { values?: unknown[][] };
        }>;
      };
    };
  };

  const frames = data.results?.A?.frames ?? [];
  const records: Array<Record<string, unknown>> = [];

  for (const frame of frames) {
    const fieldNames = (frame.schema?.fields ?? []).map((field, idx) => field.name ?? `f${idx}`);
    const matrix = frame.data?.values ?? [];
    const rowCount = Math.max(0, ...matrix.map((col) => col.length));

    for (let i = 0; i < rowCount; i += 1) {
      const row: Record<string, unknown> = {};

      for (let colIndex = 0; colIndex < fieldNames.length; colIndex += 1) {
        row[fieldNames[colIndex]] = matrix[colIndex]?.[i];
      }

      records.push(row);
    }
  }

  return records;
}

function normalizeLog(row: Record<string, unknown>, index: number, req: AnalyzeRequest): RawLog {
  return {
    id: String(row.id ?? row._id ?? row.trace_id ?? `row-${index}`),
    timestamp: String(
      row.timestamp ?? row.fluentbit_timestamp ?? row["@timestamp"] ?? row.time ?? new Date().toISOString()
    ),
    level: String(row.level ?? req.logLevel ?? "UNKNOWN"),
    message: String(row["$qw_message"] ?? row.message ?? row.log ?? "Unknown log message"),
    serviceName: String(row["kubernetes.labels.service"] ?? row.service ?? req.queryFields.serviceName ?? ""),
    containerName: row["kubernetes.container_name"] ? String(row["kubernetes.container_name"]) : undefined,
    appLabel: row["kubernetes.labels.app"] ? String(row["kubernetes.labels.app"]) : undefined,
    exception: row.exception ? String(row.exception) : undefined,
    log: row.log ? String(row.log) : undefined,
    traceId: row.trace_id ? String(row.trace_id) : row.traceId ? String(row.traceId) : undefined,
    spanId: row.spanId ? String(row.spanId) : undefined,
    mdcTraceId: row["mdc.traceId"] ? String(row["mdc.traceId"]) : undefined,
    mdcSpanId: row["mdc.spanId"] ? String(row["mdc.spanId"]) : undefined
  };
}

export async function fetchQuickwitLogs(req: AnalyzeRequest): Promise<RawLog[]> {
  const grafana = resolveGrafanaConfig(req.environment, req.bucket);
  const fromEpochMs = toEpochMsFromUaeString(req.timeRange.from);
  const toEpochMs = toEpochMsFromUaeString(req.timeRange.to);
  const lowerLabel = grafana.datasourceLabel.toLowerCase();
  const needsHistogramAgg = lowerLabel.includes("staging") || lowerLabel.includes("dev");

  const body = {
    from: String(fromEpochMs),
    to: String(toEpochMs),
    queries: [
      {
        refId: "A",
        datasource: {
          type: "quickwit-quickwit-datasource",
          uid: grafana.datasourceUid
        },
        query: req.builtQuery,
        alias: "",
        metrics: [
          {
            id: "3",
            type: "logs",
            settings: {
              limit: "100",
              sortDirection: "desc"
            }
          }
        ],
        bucketAggs: needsHistogramAgg
          ? [
              {
                type: "date_histogram",
                id: "2",
                settings: { interval: "auto" },
                field: ""
              }
            ]
          : [],
        timeField: ""
      }
    ]
  };

  const response = await fetch(`${grafana.baseUrl}/api/ds/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: req.oktaSession,
      "x-grafana-org-id": process.env.GRAFANA_ORG_ID ?? "1"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`Grafana datasource query failed with status ${response.status}`);
  }

  const payload = await response.json();
  const rows = parseFrames(payload);

  if (rows.length === 0) {
    return [];
  }

  return rows.map((row, index) => normalizeLog(row, index, req));
}
