import { useMemo, useState } from "react";
import { buildStructuredQuery } from "@clarity/shared";
import type { QueryFormState, DashboardState } from "./types";
import { TopBar } from "./components/TopBar";
import { ResultsTable } from "./components/ResultsTable";
import { runAnalyze } from "./lib/api";
import { BUCKETS_BY_ENV } from "./lib/options";

const initialForm: QueryFormState = {
  environment: "prod",
  bucket: BUCKETS_BY_ENV.prod[0],
  logLevel: "ERROR",
  timePreset: "15m",
  oktaSession: "",
  queryFields: {
    containerName: "extranet"
  },
  queryPreview: buildStructuredQuery({
    fields: { containerName: "extranet" },
    logLevel: "ERROR"
  })
};

function App() {
  const [form, setForm] = useState<QueryFormState>(initialForm);
  const [dashboard, setDashboard] = useState<DashboardState>({
    loading: false,
    error: null,
    data: null
  });

  const disabled = useMemo(() => {
    return dashboard.loading || form.oktaSession.trim().length < 8 || form.bucket.trim().length < 2;
  }, [dashboard.loading, form.oktaSession, form.bucket]);

  async function handleSubmit() {
    setDashboard((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const data = await runAnalyze(form);
      setDashboard({ loading: false, error: null, data });
    } catch (error) {
      setDashboard({
        loading: false,
        error: error instanceof Error ? error.message : "Unknown error while analyzing logs",
        data: null
      });
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sand via-white to-mist p-4 font-body text-slate-800 md:p-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-6 rounded-2xl bg-slate-900 p-6 text-white shadow-panel">
          <p className="mb-2 text-sm uppercase tracking-[0.28em] text-emerald-300">Tajawal Hotels QA</p>
          <h1 className="font-heading text-3xl font-semibold md:text-4xl">Clarity Log Sentinel</h1>
          <p className="mt-3 max-w-3xl text-sm text-slate-200">
            High-speed log intelligence for production and staging with PM-ready explanations and first-failure traceback.
          </p>
        </section>

        <TopBar value={form} onChange={setForm} onSubmit={handleSubmit} disabled={disabled} />
        <ResultsTable data={dashboard.data} loading={dashboard.loading} error={dashboard.error} />
      </div>
    </main>
  );
}

export default App;
