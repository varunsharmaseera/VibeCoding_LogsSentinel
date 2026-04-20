import type { Environment, LogLevel } from "@clarity/shared";

export const LOG_LEVELS: LogLevel[] = ["TRACE", "DEBUG", "INFO", "WARN", "ERROR", "FATAL", "CRITICAL"];

export const BUCKETS_BY_ENV: Record<Environment, string[]> = {
  prod: [
    "Quickwit-hotels",
    "activity-consolelogs-prod-apps-logs",
    "cross-products-consolelogs-prod-apps-logs",
    "ems-consolelogs-prod-apps-logs",
    "finance-consolelogs-prod-apps-logs",
    "flights-consolelogs-prod-apps-logs",
    "hotels-consolelogs-prod-apps-extranet-logs",
    "hotels-consolelogs-prod-apps-logs",
    "hub-consolelogs-prod-apps-logs",
    "kong-consolelogs-prod-apps",
    "martech-applicationapilogs-prod-apps-logs",
    "martech-consolelogs-prod-apps-logs",
    "oms-consolelogs-prod-apps-logs",
    "Quickwit-nginx",
    "shared-consolelogs-prod-apps-logs",
    "web-consolelogs-prod-apps-logs"
  ],
  staging: [
    "hotels-consolelogs-staging-logs",
    "activity-consolelogs-staging-logs",
    "cross-products-consolelogs-staging-logs",
    "ems-consolelogs-staging-logs",
    "finance-consolelogs-staging-logs",
    "flights-consolelogs-istio-staging-logs",
    "flights-consolelogs-staging-logs",
    "hub-consolelogs-staging-logs",
    "kong-consolelogs-staging-logs",
    "martech-applicationapilogs-staging-logs",
    "martech-consolelogs-staging-logs",
    "oms-consolelogs-staging-logs",
    "oms-v3-logging-service-staging",
    "shared-consolelogs-staging-logs",
    "web-consolelogs-staging-logs"
  ],
  dev: [
    "hotels-consolelogs-dev-logs",
    "hotel-log-quickwit-dev",
    "activity-consolelogs-dev-logs",
    "cross-products-consolelogs-dev-logs",
    "ems-consolelogs-dev-logs",
    "finance-consolelogs-dev-logs",
    "flights-consolelogs-dev-logs",
    "hub-consolelogs-dev-logs",
    "kong-consolelogs-dev-logs",
    "martech-applicationapilogs-dev-logs",
    "martech-consolelogs-dev-logs",
    "oms-consolelogs-dev-logs",
    "oms-v3-logging-service-dev",
    "shared-consolelogs-dev-logs",
    "web-consolelogs-dev-logs"
  ]
};

export const QUERY_FIELD_DEFS: Array<{ key: keyof import("@clarity/shared").QueryFields; label: string; placeholder: string }> = [
  { key: "containerName", label: "Container Name", placeholder: "extranet" },
  { key: "serviceName", label: "Service Name", placeholder: "extranet" },
  { key: "appLabel", label: "App Label", placeholder: "extranet" },
  { key: "timestamp", label: "Timestamp", placeholder: "2026-04-19 22:52:24.158" },
  { key: "exception", label: "Exception", placeholder: "Rates" },
  { key: "message", label: "Message", placeholder: "rate success" },
  { key: "traceId", label: "Trace ID", placeholder: "5544726e7d19eef1a7c677bcb4126ff7" },
  { key: "spanId", label: "Span ID", placeholder: "a88f303fc580cfaa" },
  { key: "mdcTraceId", label: "MDC Trace ID", placeholder: "47e276c2b14dd10767077afefe18fdff" },
  { key: "mdcSpanId", label: "MDC Span ID", placeholder: "049214410164d0bc" },
  { key: "log", label: "Log", placeholder: "planning" }
];
