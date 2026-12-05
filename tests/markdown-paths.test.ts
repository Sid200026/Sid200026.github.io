import { test } from "node:test";
import assert from "node:assert/strict";
import { isFilePath, markdownPath } from "../src/lib/markdown-paths.ts";

test("Markdown twins and file paths", () => {
  assert.equal(markdownPath("/"), "/index.md");
  assert.equal(markdownPath("/research"), "/research.md");
  assert.equal(markdownPath("/research/"), "/research.md");
  assert.equal(isFilePath("/llms.txt"), true);
  assert.equal(isFilePath("/index.md"), true);
  assert.equal(isFilePath("/research"), false);
  assert.equal(isFilePath("/"), false);
});
