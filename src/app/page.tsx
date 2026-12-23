"use client";

import { useSyncExternalStore } from "react";
import { emptyLine, PROVIDERS, TASKS, QUALITY, type Line } from "@/lib/lines";
import { subscribe, getLines, getServerLines, saveLines } from "@/lib/store";

const selects = [
  { key: "provider", label: "Provider", options: PROVIDERS },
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

export default function Home() {
  const lines = useSyncExternalStore(subscribe, getLines, getServerLines);

  function update(index: number, change: Partial<Line>) {
    saveLines(lines.map((line, i) => (i === index ? { ...line, ...change } : line)));
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">Find out what your AI API should cost</h1>

      {lines.map((line, i) => (
        <fieldset key={i} className="mt-6 space-y-3 border-t pt-4">
          <legend className="font-semibold">Workload {i + 1}</legend>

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

          <label className="block">
            Model name
            <input
              className={field}
              value={line.model}
              onChange={(e) => update(i, { model: e.target.value })}
            />
          </label>

          {numbers.map(({ key, label }) => (
            <label key={key} className="block">
              {label}
              <input
                type="number"
                min={0}
                max={key.endsWith("Pct") ? 100 : undefined}
                className={field}
                value={line[key]}
                onChange={(e) => update(i, { [key]: Number(e.target.value) })}
              />
            </label>
          ))}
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