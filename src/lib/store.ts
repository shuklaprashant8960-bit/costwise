import { emptyLine, parseLines, type Line } from "./lines";

const KEY = "workload";
const serverLines = [emptyLine];
let cache: Line[] | null = null;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLines() {
  cache ??= parseLines(localStorage.getItem(KEY));
  return cache;
}

export function getServerLines() {
  return serverLines;
}

export function saveLines(lines: Line[]) {
  cache = lines;
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((listener) => listener());
}