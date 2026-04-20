import { buildStructuredQuery, type AnalyzeResponse } from "@clarity/shared";
import type { QueryFormState } from "../types";
import { buildAbsoluteRangeUae } from "./time";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8787/api";

export async function runAnalyze(form: QueryFormState): Promise<AnalyzeResponse> {
  const range = buildAbsoluteRangeUae(form.timePreset);
  const builtQuery = form.queryPreview.trim().length > 0
    ? form.queryPreview.trim()
    : buildStructuredQuery({ fields: form.queryFields, logLevel: form.logLevel });

  if (form.queryFields.timestamp) {
    const timestampPattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}$/;
    if (!timestampPattern.test(form.queryFields.timestamp)) {
      throw new Error("Timestamp must be in format YYYY-MM-DD HH:mm:ss.SSS");
    }
  }

  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      environment: form.environment,
      bucket: form.bucket,
      logLevel: form.logLevel,
      timeRange: range,
      oktaSession: form.oktaSession,
      queryFields: form.queryFields,
      builtQuery
    })
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Failed to analyze logs.");
  }

  return (await response.json()) as AnalyzeResponse;
}
