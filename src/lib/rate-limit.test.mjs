import assert from "node:assert/strict";
import { test } from "node:test";
import { isRateLimited } from "./rate-limit.ts";

const MINUTE = 60_000;

test("allows 5 a minute, then blocks for 15 minutes", () => {
  for (let i = 0; i < 5; i++) assert.equal(isRateLimited("a", 1000 + i), false);
  assert.equal(isRateLimited("a", 1005), true);
  assert.equal(isRateLimited("b", 1005), false, "others are not affected");
  assert.equal(isRateLimited("a", 1004 + 15 * MINUTE), true, "retrying does not extend the block");
  assert.equal(isRateLimited("a", 1005 + 15 * MINUTE), false);
});

test("old requests stop counting after a minute", () => {
  for (let i = 0; i < 20; i++) assert.equal(isRateLimited("slow", i * 12_001), false);
});
