import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

test("JSON files validate against schemas", () => {
  const result = spawnSync(
    "node",
    ["--experimental-strip-types", "./script/validate-json-schemas.ts"],
    {
      stdio: "pipe",
      encoding: "utf8",
    },
  );

  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
  }

  assert.strictEqual(result.status, 0);
});
