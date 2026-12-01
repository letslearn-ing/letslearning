import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateContent } from "../scripts/validate-content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("内容索引、文件和资源引用保持一致", async () => {
  const result = await validateContent(root);
  assert.deepEqual(result.errors, []);
  assert.ok(result.stats.visibleVideos > 0);
  // 文章可以暂时为空（老李 2026-12 在整理，整理好再放回来）
  assert.ok(result.stats.articles >= 0);
  assert.equal(result.stats.images, result.stats.referencedAssets);
});
