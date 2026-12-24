import { expect, test } from "vitest";
import { analyse } from "./cost";
import { emptyLine } from "./lines";

const line = {
  ...emptyLine,
  model: "gpt-6.3-astra",
  requests: 10000,
  inputTokens: 2000,
  outputTokens: 500,
  repeatedPct: 50,
  batchPct: 40,
};

test("calculates the current cost", () => {
  expect(analyse(line)!.now).toBeCloseTo(360);
});

test("picks a cheaper model that is good enough", () => {
  expect(analyse(line)!.best.id).toBe("gpt-6.1-terra");
});

test("keeps a frontier model when required", () => {
  expect(analyse({ ...line, quality: "frontier" })!.best.id).toBe("gpt-6.3-astra");
});

test("does not double count savings", () => {
  const { savings, now, final } = analyse(line)!;
  expect(savings.model + savings.caching + savings.batch).toBeCloseTo(now - final);
  expect(final).toBeCloseTo(28.4);
});

test("returns nothing for an unknown model", () => {
  expect(analyse({ ...line, model: "" })).toBeNull();
});