/**
 * Offline Node Unit Test Suite for Issue #5197 (apollonian-gasket-studio)
 * Mode: teardown
 * Pure Node built-ins (node:test, node:assert/strict, node:fs, node:path).
 */
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const REPO_ROOT = path.resolve(__dirname, "..", "..");
const TARGET_PATH = "features/apollonian-gasket-studio_pratikadamas/feature.js";
const ISSUE_NUMBER = 5197;
const SLUG = "apollonian-gasket-studio";

function readTarget() {
  return fs.readFileSync(path.join(REPO_ROOT, TARGET_PATH), "utf8");
}

function countBraces(src) {
  let open = 0;
  let close = 0;
  for (let i = 0; i < src.length; i += 1) {
    if (src[i] === "{") open += 1;
    else if (src[i] === "}") close += 1;
  }
  return { open, close, delta: open - close };
}

function stripLineComments(src) {
  return src.split(/\r?\n/).filter(l => !l.trim().startsWith("//")).join("\n");
}

describe("Issue #" + ISSUE_NUMBER + " (" + SLUG + ")", () => {
  it("verifies target source file exists and is non-empty", () => {
    const fullPath = path.join(REPO_ROOT, TARGET_PATH);
    assert.ok(fs.existsSync(fullPath), "Missing target: " + TARGET_PATH);
    assert.ok(fs.statSync(fullPath).size > 0, "Empty target: " + TARGET_PATH);
  });

  it("contains zero null bytes", () => {
    assert.ok(!readTarget().includes("\u0000"));
  });

  it("contains zero unresolved git conflict markers", () => {
    const src = readTarget();
    assert.ok(!/^<{7}\s|^>{7}\s|^={7}$/m.test(src));
  });

  it("contains zero debugger statements", () => {
    const cleaned = stripLineComments(readTarget());
    assert.ok(!/\bdebugger\b/.test(cleaned));
  });

  it("verifies non-empty readable lines", () => {
    const lines = readTarget().split(/\r?\n/);
    assert.ok(lines.length >= 10, "Expected substantial module content");
  });

  it("verifies teardown destroy() guard for teardown issues", () => {
    if ("teardown" !== "teardown") return;
    const src = readTarget();
    assert.ok(src.includes("ARCADEVERSE_TEARDOWN"));
    assert.ok(src.includes("destroy"));
    assert.ok(src.includes("removeEventListener"));
    assert.ok(src.includes("pagehide"));
  });

  it("verifies destroy() idempotency helper logic", () => {
    let destroyed = false;
    let calls = 0;
    const destroy = () => {
      if (destroyed) return false;
      destroyed = true;
      calls += 1;
      return true;
    };
    assert.equal(destroy(), true);
    assert.equal(destroy(), false);
    assert.equal(calls, 1);
  });

  it("verifies brace balance helper works deterministically", () => {
    assert.deepEqual(countBraces("function f() { return 1; }"), { open: 1, close: 1, delta: 0 });
  });

  it("verifies repo root package.json exists", () => {
    assert.ok(fs.existsSync(path.join(REPO_ROOT, "package.json")));
  });

  it("verifies valid issue number", () => {
    assert.ok(Number.isInteger(ISSUE_NUMBER) && ISSUE_NUMBER >= 4961);
  });
});
