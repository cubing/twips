#!/usr/bin/env -S bun run --

import { spawnSync } from "node:child_process";
import { readdir } from "node:fs/promises";

async function collectJson(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { recursive: true });
  return entries
    .filter(
      (entry): entry is string =>
        typeof entry === "string" && entry.endsWith(".json"),
    )
    .map((entry) => `${directory}/${entry}`);
}

const allJsonFiles = [
  ...(await collectJson("samples")),
  ...(await collectJson("src")),
];

const kpuzzleFiles = allJsonFiles.filter(
  (file) => file.endsWith(".kpuzzle.json") || file.endsWith(".def.json"),
);
const patternFiles = allJsonFiles.filter(
  (file) => !kpuzzleFiles.includes(file),
);

const isBun = typeof (globalThis as { Bun?: unknown }).Bun !== "undefined";

function validate(schemaPath: string, files: string[]): void {
  if (files.length === 0) {
    return;
  }

  const args = isBun
    ? ["x", "ajv-cli", "validate", "-s", schemaPath]
    : ["-y", "ajv-cli", "validate", "-s", schemaPath];
  for (const file of files) {
    args.push("-d", file);
  }

  const command = isBun ? "bun" : "npx";
  const result = spawnSync(command, args, {
    stdio: "pipe",
    encoding: "utf8",
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;

  if (result.status !== 0) {
    throw new Error(`JSON schema validation failed:\n${output}`);
  }

  if (output.trim()) {
    console.log(output.trim());
  }
}

validate(
  "node_modules/cubing/experimental-json-schema/kpuzzle/KPuzzleDefinition.schema.json",
  kpuzzleFiles,
);
validate(
  "node_modules/cubing/experimental-json-schema/kpuzzle/KPatternData.schema.json",
  patternFiles,
);

console.log(`Validated ${allJsonFiles.length} JSON files against schemas.`);
