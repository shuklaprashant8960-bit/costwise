import { expect, test } from "vitest";
import { emptyLine, parseLines } from "./lines";

test("bad saved data gives one empty line", () => {
  expect(parseLines("not json")).toEqual([emptyLine]);
});