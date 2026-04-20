import type { LogLevel, QueryFields } from "./contracts.js";

function quote(value: string): string {
  const escaped = value.replace(/"/g, '\\"').trim();
  return `"${escaped}"`;
}

function fieldTerm(field: string, value?: string): string | null {
  if (!value || value.trim().length === 0) {
    return null;
  }

  return `${field}:${quote(value)}`;
}

export function buildStructuredQuery(input: {
  fields: QueryFields;
  logLevel?: LogLevel;
}): string {
  const terms: string[] = [];

  const mapping: Array<[string, string | undefined]> = [
    ["kubernetes.container_name", input.fields.containerName],
    ["kubernetes.labels.service", input.fields.serviceName],
    ["kubernetes.labels.app", input.fields.appLabel],
    ["exception", input.fields.exception],
    ["log", input.fields.log],
    ["message", input.fields.message],
    ["mdc.spanId", input.fields.mdcSpanId],
    ["mdc.traceId", input.fields.mdcTraceId],
    ["spanId", input.fields.spanId],
    ["traceId", input.fields.traceId],
    ["timestamp", input.fields.timestamp]
  ];

  for (const [field, value] of mapping) {
    const term = fieldTerm(field, value);
    if (term) {
      terms.push(term);
    }
  }

  if (input.logLevel) {
    terms.push(`level:(${quote(input.logLevel)})`);
  }

  return terms.length > 0 ? terms.join(" AND ") : "*";
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"');
  }

  return trimmed;
}

function normalizeValue(rawValue: string): string {
  const trimmed = rawValue.trim();

  // Handles syntax like level:("ERROR")
  if (trimmed.startsWith("(") && trimmed.endsWith(")")) {
    return unquote(trimmed.slice(1, -1).trim());
  }

  return unquote(trimmed);
}

function splitTerms(query: string): string[] {
  const terms: string[] = [];
  let current = "";
  let inQuote = false;

  for (let i = 0; i < query.length; i += 1) {
    const char = query[i];
    const nextAnd = query.slice(i, i + 5);

    if (char === '"' && query[i - 1] !== "\\") {
      inQuote = !inQuote;
    }

    if (!inQuote && nextAnd === " AND ") {
      if (current.trim().length > 0) {
        terms.push(current.trim());
      }
      current = "";
      i += 4;
      continue;
    }

    current += char;
  }

  if (current.trim().length > 0) {
    terms.push(current.trim());
  }

  return terms;
}

function parseFieldMap(query: string): Record<string, string> {
  const map: Record<string, string> = {};

  for (const term of splitTerms(query)) {
    const separator = term.indexOf(":");
    if (separator === -1) {
      continue;
    }

    const key = term.slice(0, separator).trim();
    const value = term.slice(separator + 1).trim();

    if (!key || !value) {
      continue;
    }

    map[key] = normalizeValue(value);
  }

  return map;
}

export function parseStructuredQuery(query: string): {
  fields: QueryFields;
  logLevel?: LogLevel;
} {
  const fieldMap = parseFieldMap(query);

  const fields: QueryFields = {
    containerName: fieldMap["kubernetes.container_name"],
    serviceName: fieldMap["kubernetes.labels.service"],
    appLabel: fieldMap["kubernetes.labels.app"],
    exception: fieldMap.exception,
    log: fieldMap.log,
    message: fieldMap.message,
    mdcSpanId: fieldMap["mdc.spanId"],
    mdcTraceId: fieldMap["mdc.traceId"],
    spanId: fieldMap.spanId,
    traceId: fieldMap.traceId,
    timestamp: fieldMap.timestamp
  };

  const rawLevel = fieldMap.level?.toUpperCase();
  const accepted = ["TRACE", "DEBUG", "INFO", "WARN", "ERROR", "FATAL", "CRITICAL"] as const;
  const logLevel = accepted.includes(rawLevel as (typeof accepted)[number])
    ? (rawLevel as LogLevel)
    : undefined;

  return { fields, logLevel };
}
