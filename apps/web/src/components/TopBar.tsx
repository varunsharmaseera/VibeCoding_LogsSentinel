import { buildStructuredQuery, parseStructuredQuery, type Environment, type LogLevel, type QueryFields } from "@clarity/shared";
import type { QueryFormState, TimePreset } from "../types";
import { BUCKETS_BY_ENV, LOG_LEVELS, QUERY_FIELD_DEFS } from "../lib/options";

const PRESETS: TimePreset[] = ["5m", "15m", "1h", "24h"];

interface TopBarProps {
  value: QueryFormState;
  onChange: (next: QueryFormState) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

function setField<T extends keyof QueryFormState>(
  current: QueryFormState,
  key: T,
  value: QueryFormState[T]
): QueryFormState {
  return { ...current, [key]: value };
}

export function TopBar({ value, onChange, onSubmit, disabled }: TopBarProps) {
  const buckets = BUCKETS_BY_ENV[value.environment];

  const syncQueryPreview = (nextFields: QueryFields, nextLevel?: LogLevel) => {
    return buildStructuredQuery({ fields: nextFields, logLevel: nextLevel });
  };

  const updateQueryField = (key: keyof QueryFields, fieldValue: string) => {
    const nextFields = {
      ...value.queryFields,
      [key]: fieldValue
    };

    onChange({
      ...value,
      queryFields: nextFields,
      queryPreview: syncQueryPreview(nextFields, value.logLevel)
    });
  };

  const updateFromQueryPreview = (rawQuery: string) => {
    const parsed = parseStructuredQuery(rawQuery);
    onChange({
      ...value,
      queryPreview: rawQuery,
      queryFields: parsed.fields,
      logLevel: parsed.logLevel
    });
  };

  return (
    <header className="rounded-2xl bg-white/90 p-4 shadow-panel ring-1 ring-slate-200 backdrop-blur">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Environment
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={value.environment}
            onChange={(event) => {
              const nextEnvironment = event.target.value as Environment;
              onChange({
                ...value,
                environment: nextEnvironment,
                bucket: BUCKETS_BY_ENV[nextEnvironment][0] ?? "",
                queryPreview: syncQueryPreview(value.queryFields, value.logLevel)
              });
            }}
          >
            <option value="prod">Prod</option>
            <option value="staging">Staging</option>
            <option value="dev">Dev</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Bucket
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={value.bucket}
            onChange={(event) => onChange(setField(value, "bucket", event.target.value))}
          >
            {buckets.map((bucket) => (
              <option key={bucket} value={bucket}>
                {bucket}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Log Level
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={value.logLevel ?? ""}
            onChange={(event) =>
              onChange({
                ...setField(value, "logLevel", (event.target.value || undefined) as LogLevel | undefined),
                queryPreview: syncQueryPreview(
                  value.queryFields,
                  (event.target.value || undefined) as LogLevel | undefined
                )
              })
            }
          >
            <option value="">Any</option>
            {LOG_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Time Range
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={value.timePreset}
            onChange={(event) => onChange(setField(value, "timePreset", event.target.value as TimePreset))}
          >
            {PRESETS.map((preset) => (
              <option key={preset} value={preset}>
                Last {preset}
              </option>
            ))}
          </select>
        </label>

        <label className="col-span-1 flex flex-col gap-1 text-sm font-medium text-slate-700 xl:col-span-4">
          Okta Session Cookie (full Cookie header)
          <input
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
            value={value.oktaSession}
            onChange={(event) => onChange(setField(value, "oktaSession", event.target.value))}
            placeholder="sessionid=...; grafana_session=..."
          />
        </label>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {QUERY_FIELD_DEFS.map((def) => (
          <label key={def.key} className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            {def.label}
            <input
              className="rounded-lg border border-slate-300 bg-white px-3 py-2"
              value={value.queryFields[def.key] ?? ""}
              onChange={(event) => updateQueryField(def.key, event.target.value)}
              placeholder={def.placeholder}
            />
          </label>
        ))}
      </div>

      <div className="mt-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Query Preview (editable)
          <textarea
            value={value.queryPreview}
            onChange={(event) => updateFromQueryPreview(event.target.value)}
            className="min-h-24 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-700"
          />
        </label>
        <p className="mt-1 text-xs text-slate-500">
          Editing query preview updates matching fields above automatically.
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-slate-500">
          Times are sent as UAE absolute strings (UTC+4): YYYY-MM-DD HH:mm:ss
        </p>
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled}
          className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {disabled ? "Analyzing..." : "Run Sentinel"}
        </button>
      </div>
    </header>
  );
}
