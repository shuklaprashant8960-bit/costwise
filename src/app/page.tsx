"use client";

import { useSyncExternalStore } from "react";
import { analyse } from "@/lib/cost";
import { emptyLine, TASKS, QUALITY, type Line } from "@/lib/lines";
import { MODELS } from "@/lib/models";
import { subscribe, getLines, getServerLines, saveLines } from "@/lib/store";

const selects = [
  { key: "task", label: "Task", options: TASKS },
  { key: "quality", label: "Quality needed", options: QUALITY },
] as const;

const numbers = [
  { key: "requests", label: "Requests per month" },
  { key: "inputTokens", label: "Input tokens per request" },
  { key: "outputTokens", label: "Output tokens per request" },
  { key: "repeatedPct", label: "Repeated input (%)" },
  { key: "batchPct", label: "Can wait 24 hours (%)" },
] as const;

const field = "mt-1 w-full rounded border border-gray-400 bg-transparent p-2";
const money = (n: number) => `$${n.toFixed(2)}`;
function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  const width = total > 0 ? (value / total) * 100 : 0;
  return (
    <div className="mt-2">
      <p className="text-sm">{label}: {money(value)}</p>
      <div className="h-3 rounded bg-green-600" style={{ width: `${width}%` }} />
    </div>
  );
}

function Result({ line }: { line: Line }) {
  const result = analyse(line);
  if (!result) return <p>Choose your current model to see savings.</p>;

  const { now, best, final, savings, options } = result;
  return (
    <div className="rounded border p-3" aria-live="polite">
      <p>Now: {money(now)} / month</p>
      <p>With {best.id}: {money(final)} / month</p>
            {savings.total < 50 ? (
        <p className="text-xl font-bold">
          You&apos;re already efficient. Possible savings are only {money(savings.total)} a month.
        </p>
      ) : (
        <p className="text-xl font-bold">
          Save {money(savings.total)} a month, {money(savings.total * 12)} a year
        </p>
      )}
           <Bar label="Cheaper model" value={savings.model} total={savings.total} />
      <Bar label="Caching" value={savings.caching} total={savings.total} />
      <Bar label="Batch" value={savings.batch} total={savings.total} />
      <p className="mt-2 font-semibold">Options (before caching and batch)</p>
      <ul>
        {options.map(({ model, cost }) => (
          <li key={model.id}>{model.id}: {money(cost)}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const lines = useSyncExternalStore(subscribe, getLines, getServerLines);

  function update(index: number, change: Partial<Line>) {
    saveLines(lines.map((line, i) => (i === index ? { ...line, ...change } : line)));
  }

   return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">Find out what your AI API should cost</h1>

      {lines.length > 1 && (
        <p className="mt-4 rounded border p-3 text-xl font-bold">
          Total savings:{" "}
          {money(lines.reduce((sum, line) => sum + (analyse(line)?.savings.total ?? 0), 0))} a month
        </p>
      )}

      {lines.map((line, i) => (
        <fieldset key={i} className="mt-6 space-y-3 border-t pt-4">
          <legend className="font-semibold">Workload {i + 1}</legend>

          <label className="block">
            Current model
            <select
              className={field}
              value={line.model}
              onChange={(e) => update(i, { model: e.target.value })}
            >
              <option value="" className="text-black">Select a model</option>
              {MODELS.map((m) => (
                <option key={m.id} className="text-black">{m.id}</option>
              ))}
            </select>
          </label>

          {selects.map(({ key, label, options }) => (
            <label key={key} className="block">
              {label}
              <select
                className={field}
                value={line[key]}
                onChange={(e) => update(i, { [key]: e.target.value })}
              >
                {options.map((option) => (
                  <option key={option} className="text-black">{option}</option>
                ))}
              </select>
            </label>
          ))}

          {numbers.map(({ key, label }) => (
            <label key={key} className="block">
              {label}
              <input
                type="number"
                min={0}
                max={key.endsWith("Pct") ? 100 : undefined}
                className={field}
                value={line[key]}
                placeholder="0"
                onChange={(e) => update(i, { [key]: Number(e.target.value) || 0})}
              />
            </label>
          ))}

          <Result line={line} />

          {lines.length > 1 && (
            <button
              className="rounded border px-3 py-1"
              onClick={() => saveLines(lines.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          )}
        </fieldset>
      ))}

      <button
        className="mt-6 rounded border px-4 py-2"
        onClick={() => saveLines([...lines, emptyLine])}
      >
        Add workload
      </button>
    </main>
  );
}