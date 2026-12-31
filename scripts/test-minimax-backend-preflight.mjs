import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { inspectMiniMaxCli } from "./minimax-backend-preflight.mjs";

test("requires an explicit absolute path", () => {
  assert.equal(inspectMiniMaxCli("mcode").reason, "explicit_absolute_path_required");
  assert.equal(inspectMiniMaxCli().executable, false);
});

test("inventory is read-only, resolves npm links and never advertises execution", () => {
  const root = mkdtempSync(join(tmpdir(), "minimax-inventory-test-"));
  try {
    const pkg = join(root, "node_modules", "@minimax-ai", "code");
    const bin = join(root, "node_modules", ".bin");
    mkdirSync(pkg, { recursive: true });
    mkdirSync(bin, { recursive: true });
    const entry = join(pkg, "cli.js");
    const manifest = join(pkg, "package.json");
    // If inadvertently executed, the fixture fails loudly.
    writeFileSync(entry, "throw new Error('must not execute');\n");
    const link = join(bin, "mcode");
    symlinkSync(entry, link);
    const writeManifest = (data) => writeFileSync(manifest, JSON.stringify(data));
    writeManifest({ name: "@minimax-ai/code", version: "0.9.4", bin: { mcode: "./cli.js" } });
    assert.deepEqual(inspectMiniMaxCli(link), {
      backend: "minimax", status: "installed_unqualified", version: "0.9.4", executable: false
    });
    writeManifest({ name: "other-package", version: "0.9.4", bin: { mcode: "./cli.js" } });
    assert.equal(inspectMiniMaxCli(link).reason, "unexpected_package_identity");
    writeFileSync(join(pkg, "other.js"), "");
    writeManifest({ name: "@minimax-ai/code", version: "0.9.4", bin: { mcode: "./other.js" } });
    assert.equal(inspectMiniMaxCli(link).reason, "entrypoint_mismatch");
    writeManifest({ name: "@minimax-ai/code", version: "secret-like-not-a-version", bin: { mcode: "./cli.js" } });
    assert.equal(inspectMiniMaxCli(link).reason, "invalid_package_version");
    assert.equal(inspectMiniMaxCli(join(root, "missing")).executable, false);
    writeFileSync(manifest, "not-json");
    assert.equal(inspectMiniMaxCli(link).reason, "package_unavailable");
    rmSync(manifest);
    symlinkSync(join(pkg, "other.js"), manifest);
    assert.equal(inspectMiniMaxCli(link).reason, "invalid_package_manifest");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
