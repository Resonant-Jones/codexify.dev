// Local, read-only inventory of an explicitly selected MiniMax Code CLI.
// This script does not launch programs, load model credentials, or speak MCP.
import { lstatSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const PACKAGE = "@minimax-ai/code";
const unavailable = (reason) => ({ backend: "minimax", status: "unavailable", reason, executable: false });

export function inspectMiniMaxCli(path) {
  if (typeof path !== "string" || !isAbsolute(path)) {
    return unavailable("explicit_absolute_path_required");
  }
  try {
    const entry = realpathSync(path);
    const entryStat = statSync(entry);
    if (!entryStat.isFile()) return unavailable("not_a_regular_file");
    const packageDir = dirname(entry);
    const manifestPath = resolve(packageDir, "package.json");
    const manifestStat = lstatSync(manifestPath);
    if (!manifestStat.isFile() || manifestStat.size > 64 * 1024) {
      return unavailable("invalid_package_manifest");
    }
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (manifest.name !== PACKAGE || typeof manifest.bin?.mcode !== "string" || isAbsolute(manifest.bin.mcode)) {
      return unavailable("unexpected_package_identity");
    }
    if (resolve(packageDir, manifest.bin.mcode) !== entry) {
      return unavailable("entrypoint_mismatch");
    }
    if (typeof manifest.version !== "string" || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(manifest.version)) {
      return unavailable("invalid_package_version");
    }
    // Metadata alone does not establish execution, authorization, or billing readiness.
    return { backend: "minimax", status: "installed_unqualified", version: manifest.version, executable: false };
  } catch {
    return unavailable("package_unavailable");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = inspectMiniMaxCli(process.argv.length === 3 ? process.argv[2] : undefined);
  console.log(JSON.stringify(result));
  if (result.status === "unavailable") process.exitCode = 2;
}
