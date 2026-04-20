import { Router } from "express";
import { z } from "zod";
import type { AnalyzeRequest, AnalyzeResponse, RawLog } from "@clarity/shared";
import { fetchQuickwitLogs, toEpochMsFromUaeString } from "../services/quickwitClient.js";
import { findFirstFailure } from "../services/tracebackService.js";
import { explainErrorForPm } from "../services/aiExplainer.js";
import { buildGrafanaLink } from "../services/grafanaLinkBuilder.js";

const uaeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false
});

const requestSchema = z.object({
  environment: z.enum(["prod", "staging", "dev"]),
  bucket: z.string().min(1),
  logLevel: z.enum(["TRACE", "DEBUG", "INFO", "WARN", "ERROR", "FATAL", "CRITICAL"]).optional(),
  oktaSession: z.string().min(8),
  timeRange: z.object({
    from: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  }),
  builtQuery: z.string(),
  queryFields: z
    .object({
      containerName: z.string().optional(),
      serviceName: z.string().optional(),
      appLabel: z.string().optional(),
      exception: z.string().optional(),
      message: z.string().optional(),
      traceId: z.string().optional(),
      spanId: z.string().optional(),
      mdcTraceId: z.string().optional(),
      mdcSpanId: z.string().optional(),
      log: z.string().optional(),
      timestamp: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}$/).optional()
    })
    .default({})
});

function toUaeTimeLabel(isoTimestamp: string): string {
  const parts = uaeFormatter.formatToParts(new Date(isoTimestamp));
  const day = parts.find((part) => part.type === "day")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const year = parts.find((part) => part.type === "year")?.value;
  const hour = parts.find((part) => part.type === "hour")?.value;
  const minute = parts.find((part) => part.type === "minute")?.value;
  const second = parts.find((part) => part.type === "second")?.value;

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function normalizePmMeaning(text: string): string {
  return text.replace(/^Service\s+[^\s]+\s+reported\s+/i, "").trim();
}

export const analyzeRouter = Router();

analyzeRouter.post("/analyze", async (req, res, next) => {
  try {
    const parsed = requestSchema.parse(req.body) as AnalyzeRequest;
    const allLogs = await fetchQuickwitLogs(parsed);

    const rows = await Promise.all(
      allLogs.map(async (errorLog) => {
          const firstFailure = findFirstFailure(errorLog as RawLog, allLogs);
          const explained = await explainErrorForPm({
            errorLog: errorLog as RawLog,
            firstFailure
          });

          const fromEpochMs = toEpochMsFromUaeString(parsed.timeRange.from);
          const toEpochMs = toEpochMsFromUaeString(parsed.timeRange.to);

          return {
            id: errorLog.id,
            uaeTime: toUaeTimeLabel(errorLog.timestamp),
            level: errorLog.level,
            serviceName: errorLog.serviceName,
            containerName: errorLog.containerName,
            appLabel: errorLog.appLabel,
            sourceTimestamp: errorLog.timestamp,
            exception: errorLog.exception,
            message: errorLog.message,
            log: errorLog.log,
            traceId: errorLog.traceId,
            spanId: errorLog.spanId,
            mdcTraceId: errorLog.mdcTraceId,
            mdcSpanId: errorLog.mdcSpanId,
            pmFriendlyMeaning: normalizePmMeaning(explained.pmFriendlyMeaning),
            potentialRootCause: explained.potentialRootCause,
            grafanaLink: buildGrafanaLink({
              environment: parsed.environment,
              bucket: parsed.bucket,
              builtQuery: parsed.builtQuery,
              fromEpochMs,
              toEpochMs
            })
          };
        })
    );

    const response: AnalyzeResponse = {
      rows,
      generatedAt: new Date().toISOString(),
      total: rows.length
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
});
