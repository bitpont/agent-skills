import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("download links resolve to the six reviewed portable skill folders", () => {
  const script = fileURLToPath(new URL("../downloads/package_skills.py", import.meta.url));
  execFileSync("python3", ["-I", "-B", script, "--check"], { timeout: 15000 });
});
