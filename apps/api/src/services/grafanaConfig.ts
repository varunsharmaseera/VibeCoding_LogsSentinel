import type { Environment } from "@clarity/shared";

interface GrafanaEnvironmentConfig {
  baseUrl: string;
  datasourceUid: string;
  datasourceLabel: string;
  paneKey: string;
}

const defaultConfig: Record<Environment, GrafanaEnvironmentConfig> = {
  prod: {
    baseUrl: process.env.GRAFANA_PROD_BASE_URL ?? "https://grafana-prod-devops.tajawal.io",
    datasourceUid: process.env.GRAFANA_PROD_DATASOURCE_UID ?? "af1aceae-5b16-4cf3-b133-0fb1a31ede0a",
    datasourceLabel: process.env.GRAFANA_PROD_DATASOURCE_LABEL ?? "Quickwit-hotels",
    paneKey: "vo9"
  },
  staging: {
    baseUrl: process.env.GRAFANA_STAGING_BASE_URL ?? "https://grafana-staging.tajawal.io",
    datasourceUid: process.env.GRAFANA_STAGING_DATASOURCE_UID ?? "e518febb-a48c-412d-97f9-f537dad9a3bd",
    datasourceLabel: process.env.GRAFANA_STAGING_DATASOURCE_LABEL ?? "hotels-consolelogs-staging-logs",
    paneKey: "uoq"
  },
  dev: {
    baseUrl: process.env.GRAFANA_DEV_BASE_URL ?? "https://grafana-dev.tajawal.io",
    datasourceUid: process.env.GRAFANA_DEV_DATASOURCE_UID ?? "db3b0a11-b1d5-4c47-8240-b659ea459b02",
    datasourceLabel: process.env.GRAFANA_DEV_DATASOURCE_LABEL ?? "hotel-log-quickwit-dev",
    paneKey: "ihk"
  }
};

const bucketEnvironmentMap: Record<string, Environment> = {
  "quickwit-hotels": "prod",
  "activity-consolelogs-prod-apps-logs": "prod",
  "cross-products-consolelogs-prod-apps-logs": "prod",
  "ems-consolelogs-prod-apps-logs": "prod",
  "finance-consolelogs-prod-apps-logs": "prod",
  "flights-consolelogs-prod-apps-logs": "prod",
  "hotels-consolelogs-prod-apps-extranet-logs": "prod",
  "hotels-consolelogs-prod-apps-logs": "prod",
  "hub-consolelogs-prod-apps-logs": "prod",
  "kong-consolelogs-prod-apps": "prod",
  "martech-applicationapilogs-prod-apps-logs": "prod",
  "martech-consolelogs-prod-apps-logs": "prod",
  "oms-consolelogs-prod-apps-logs": "prod",
  "quickwit-nginx": "prod",
  "shared-consolelogs-prod-apps-logs": "prod",
  "web-consolelogs-prod-apps-logs": "prod",
  "hotels-consolelogs-staging-logs": "staging",
  "activity-consolelogs-staging-logs": "staging",
  "cross-products-consolelogs-staging-logs": "staging",
  "ems-consolelogs-staging-logs": "staging",
  "finance-consolelogs-staging-logs": "staging",
  "flights-consolelogs-istio-staging-logs": "staging",
  "flights-consolelogs-staging-logs": "staging",
  "hub-consolelogs-staging-logs": "staging",
  "kong-consolelogs-staging-logs": "staging",
  "martech-applicationapilogs-staging-logs": "staging",
  "martech-consolelogs-staging-logs": "staging",
  "oms-consolelogs-staging-logs": "staging",
  "oms-v3-logging-service-staging": "staging",
  "shared-consolelogs-staging-logs": "staging",
  "web-consolelogs-staging-logs": "staging",
  "hotels-consolelogs-dev-logs": "dev",
  "hotel-log-quickwit-dev": "dev",
  "activity-consolelogs-dev-logs": "dev",
  "cross-products-consolelogs-dev-logs": "dev",
  "ems-consolelogs-dev-logs": "dev",
  "finance-consolelogs-dev-logs": "dev",
  "flights-consolelogs-dev-logs": "dev",
  "hub-consolelogs-dev-logs": "dev",
  "kong-consolelogs-dev-logs": "dev",
  "martech-applicationapilogs-dev-logs": "dev",
  "martech-consolelogs-dev-logs": "dev",
  "oms-consolelogs-dev-logs": "dev",
  "oms-v3-logging-service-dev": "dev",
  "shared-consolelogs-dev-logs": "dev",
  "web-consolelogs-dev-logs": "dev"
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function resolveGrafanaConfig(environment: Environment, bucket: string): GrafanaEnvironmentConfig {
  const selected = defaultConfig[environment];
  const normalizedBucket = normalize(bucket);

  const bucketEnv = bucketEnvironmentMap[normalizedBucket];
  if (bucketEnv) {
    return defaultConfig[bucketEnv];
  }

  return selected;
}
