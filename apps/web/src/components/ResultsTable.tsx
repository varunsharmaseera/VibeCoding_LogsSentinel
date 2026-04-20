import type { AnalyzeResponse } from "@clarity/shared";

interface ResultsTableProps {
  data: AnalyzeResponse | null;
  loading: boolean;
  error: string | null;
}

export function ResultsTable({ data, loading, error }: ResultsTableProps) {
  if (loading) {
    return <section className="mt-4 rounded-2xl bg-white p-6 shadow-panel">Crunching logs and tracebacks...</section>;
  }

  if (error) {
    return <section className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">{error}</section>;
  }

  if (!data || data.rows.length === 0) {
    return <section className="mt-4 rounded-2xl bg-white p-6 shadow-panel">No matching logs for this filter.</section>;
  }

  return (
    <section className="mt-4 overflow-hidden rounded-2xl bg-white shadow-panel">
      <div className="border-b border-slate-200 px-4 py-3 text-sm text-slate-600">
        {data.total} events analyzed, generated at {new Date(data.generatedAt).toLocaleTimeString()}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-mist text-slate-700">
            <tr>
              <th className="px-4 py-3">UAE Time</th>
              <th className="px-4 py-3">Level</th>
              <th className="px-4 py-3">Service Name</th>
              <th className="px-4 py-3">Container Name</th>
              <th className="px-4 py-3">App Label</th>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Exception</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Log</th>
              <th className="px-4 py-3">Trace ID</th>
              <th className="px-4 py-3">Span ID</th>
              <th className="px-4 py-3">PM-Friendly Meaning</th>
              <th className="px-4 py-3">Potential Root Cause</th>
              <th className="px-4 py-3">Direct Grafana Link</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100 align-top">
                <td className="px-4 py-3 font-mono text-xs">{row.uaeTime}</td>
                <td className="px-4 py-3">
                  <span className="rounded bg-red-100 px-2 py-1 text-xs font-semibold text-red-800">{row.level}</span>
                </td>
                <td className="px-4 py-3">{row.serviceName || "-"}</td>
                <td className="px-4 py-3">{row.containerName || "-"}</td>
                <td className="px-4 py-3">{row.appLabel || "-"}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.sourceTimestamp || "-"}</td>
                <td className="px-4 py-3">{row.exception || "-"}</td>
                <td className="px-4 py-3">{row.message || "-"}</td>
                <td className="px-4 py-3">{row.log || "-"}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.traceId || row.mdcTraceId || "-"}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.spanId || row.mdcSpanId || "-"}</td>
                <td className="px-4 py-3">{row.pmFriendlyMeaning}</td>
                <td className="px-4 py-3">{row.potentialRootCause}</td>
                <td className="px-4 py-3">
                  <a
                    href={row.grafanaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-ember underline-offset-2 hover:underline"
                  >
                    Open in Grafana
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
