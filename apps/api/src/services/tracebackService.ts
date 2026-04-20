import type { RawLog } from "@clarity/shared";

export function findFirstFailure(errorLog: RawLog, allLogs: RawLog[]): RawLog | undefined {
  const errorTs = Date.parse(errorLog.timestamp);
  const floor = errorTs - 10_000;

  const candidates = allLogs
    .filter((log) => {
      const ts = Date.parse(log.timestamp);
      return Number.isFinite(ts) && ts >= floor && ts < errorTs && log.id !== errorLog.id;
    })
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));

  return candidates.find((log) => log.level === "ERROR" || log.level === "WARN") ?? candidates[0];
}
