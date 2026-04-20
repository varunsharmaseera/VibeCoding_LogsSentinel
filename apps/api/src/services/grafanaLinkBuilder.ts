import type { Environment } from "@clarity/shared";
import { resolveGrafanaConfig } from "./grafanaConfig.js";

const PROD_TEMPLATE =
  "https://grafana-prod-devops.tajawal.io/explore?schemaVersion=1&panes=%7B%22vo9%22%3A%7B%22datasource%22%3A%22af1aceae-5b16-4cf3-b133-0fb1a31ede0a%22%2C%22queries%22%3A%5B%7B%22refId%22%3A%22A%22%2C%22datasource%22%3A%7B%22type%22%3A%22quickwit-quickwit-datasource%22%2C%22uid%22%3A%22af1aceae-5b16-4cf3-b133-0fb1a31ede0a%22%7D%2C%22query%22%3A%22kubernetes.container_name%3A%5C%22extranet%5C%22+AND+level%3A%28%5C%22ERROR%5C%22%29%22%2C%22alias%22%3A%22%22%2C%22metrics%22%3A%5B%7B%22id%22%3A%223%22%2C%22type%22%3A%22logs%22%2C%22settings%22%3A%7B%22limit%22%3A%22100%22%2C%22sortDirection%22%3A%22desc%22%7D%7D%5D%2C%22bucketAggs%22%3A%5B%5D%2C%22timeField%22%3A%22%22%7D%5D%2C%22range%22%3A%7B%22from%22%3A%221771358400000%22%2C%22to%22%3A%221771444799000%22%7D%2C%22panelsState%22%3A%7B%22logs%22%3A%7B%22columns%22%3A%7B%220%22%3A%22fluentbit_timestamp%22%2C%221%22%3A%22%24qw_message%22%7D%2C%22visualisationType%22%3A%22table%22%7D%7D%7D%7D&orgId=1";

const STAGING_TEMPLATE =
  "https://grafana-staging.tajawal.io/explore?schemaVersion=1&panes=%7B%22uoq%22%3A%7B%22datasource%22%3A%22e518febb-a48c-412d-97f9-f537dad9a3bd%22%2C%22queries%22%3A%5B%7B%22refId%22%3A%22A%22%2C%22datasource%22%3A%7B%22type%22%3A%22quickwit-quickwit-datasource%22%2C%22uid%22%3A%22e518febb-a48c-412d-97f9-f537dad9a3bd%22%7D%2C%22query%22%3A%22kubernetes.container_name%3A%5C%22extranet%5C%22+AND+level%3A%28%5C%22ERROR%5C%22%29%22%2C%22alias%22%3A%22%22%2C%22metrics%22%3A%5B%7B%22type%22%3A%22logs%22%2C%22id%22%3A%223%22%2C%22settings%22%3A%7B%22limit%22%3A%22100%22%2C%22sortDirection%22%3A%22desc%22%7D%7D%5D%2C%22bucketAggs%22%3A%5B%7B%22type%22%3A%22date_histogram%22%2C%22id%22%3A%222%22%2C%22settings%22%3A%7B%22interval%22%3A%22auto%22%7D%2C%22field%22%3A%22%22%7D%5D%2C%22timeField%22%3A%22%22%7D%5D%2C%22range%22%3A%7B%22from%22%3A%22now-1h%22%2C%22to%22%3A%22now%22%7D%7D%7D&orgId=1";

const DEV_TEMPLATE =
  "https://grafana-dev.tajawal.io/explore?schemaVersion=1&panes=%7B%22ihk%22%3A%7B%22datasource%22%3A%22db3b0a11-b1d5-4c47-8240-b659ea459b02%22%2C%22queries%22%3A%5B%7B%22refId%22%3A%22A%22%2C%22datasource%22%3A%7B%22type%22%3A%22quickwit-quickwit-datasource%22%2C%22uid%22%3A%22db3b0a11-b1d5-4c47-8240-b659ea459b02%22%7D%2C%22query%22%3A%22kubernetes.container_name%3A%5C%22extranet%5C%22+AND+level%3A%28%5C%22ERROR%5C%22%29%22%2C%22alias%22%3A%22%22%2C%22metrics%22%3A%5B%7B%22type%22%3A%22logs%22%2C%22id%22%3A%223%22%2C%22settings%22%3A%7B%22limit%22%3A%22100%22%2C%22sortDirection%22%3A%22desc%22%7D%7D%5D%2C%22bucketAggs%22%3A%5B%7B%22type%22%3A%22date_histogram%22%2C%22id%22%3A%222%22%2C%22settings%22%3A%7B%22interval%22%3A%22auto%22%7D%2C%22field%22%3A%22%22%7D%5D%2C%22timeField%22%3A%22%22%7D%5D%2C%22range%22%3A%7B%22from%22%3A%22now-24h%22%2C%22to%22%3A%22now%22%7D%2C%22compact%22%3Afalse%7D%7D&orgId=1";

export function buildGrafanaLink(input: {
  environment: Environment;
  bucket: string;
  builtQuery: string;
  fromEpochMs: number;
  toEpochMs: number;
}): string {
  const templateByEnv: Record<Environment, string> = {
    prod: PROD_TEMPLATE,
    staging: STAGING_TEMPLATE,
    dev: DEV_TEMPLATE
  };

  const base = new URL(templateByEnv[input.environment]);
  const grafana = resolveGrafanaConfig(input.environment, input.bucket);
  const panesRaw = base.searchParams.get("panes");

  if (!panesRaw) {
    return base.toString();
  }

  const panes = JSON.parse(panesRaw) as Record<string, unknown>;
  const paneKey = Object.keys(panes)[0] ?? grafana.paneKey;
  const pane = (panes[paneKey] as Record<string, unknown>) ?? {};
  const query = input.builtQuery;

  const queries = Array.isArray(pane.queries) ? (pane.queries as Array<Record<string, unknown>>) : [];
  if (queries.length > 0) {
    const current = queries[0];
    current.query = query;
    if (typeof current.datasource === "object" && current.datasource) {
      (current.datasource as Record<string, unknown>).uid = grafana.datasourceUid;
    }
  }

  pane.datasource = grafana.datasourceUid;
  pane.range = {
    from: String(input.fromEpochMs),
    to: String(input.toEpochMs)
  };

  panes[paneKey] = pane;
  base.searchParams.set("panes", JSON.stringify(panes));
  return base.toString();
}
