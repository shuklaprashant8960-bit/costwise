// $ per 1M tokens. level: 3 = frontier, 2 = good enough, 1 = cheapest
// Levels are a first guess: back them with benchmarks or docs later
export const MODELS = [
  { id: "gpt-6.3-astra", level: 3, input: 8, cached: 0.4, output: 40 },
  { id: "gpt-6.1-terra", level: 2, input: 1, cached: 0.05, output: 5 },
  { id: "gpt-6-luna", level: 1, input: 0.1, cached: 0.01, output: 0.5 },
];

export type Model = (typeof MODELS)[number];