import type { TimePreset } from "../types";

function formatUaeString(date: Date): string {
  const uaeMs = date.getTime() + 4 * 60 * 60 * 1000;
  const asUtc = new Date(uaeMs);

  const year = asUtc.getUTCFullYear();
  const month = String(asUtc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(asUtc.getUTCDate()).padStart(2, "0");
  const hour = String(asUtc.getUTCHours()).padStart(2, "0");
  const minute = String(asUtc.getUTCMinutes()).padStart(2, "0");
  const second = String(asUtc.getUTCSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

export function buildAbsoluteRangeUae(preset: TimePreset): { from: string; to: string } {
  const now = new Date();

  const minusByPreset: Record<TimePreset, number> = {
    "5m": 5,
    "15m": 15,
    "1h": 60,
    "24h": 1440
  };

  const from = new Date(now.getTime() - minusByPreset[preset] * 60_000);

  return {
    from: formatUaeString(from),
    to: formatUaeString(now)
  };
}
