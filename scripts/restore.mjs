import { readdirSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
const parts = readdirSync("payload").filter((name) => name.startsWith("part-")).sort();
const packed = Buffer.from(parts.map((name) => readFileSync(`payload/${name}`, "utf8")).join(""), "base64");
const tar = spawnSync("tar", ["-xzf", "-", "-C", "."], { input: packed });
if (tar.status !== 0) {
  process.stderr.write(tar.stderr);
  process.exit(tar.status ?? 1);
}
rmSync("payload", { recursive: true, force: true });
console.log("AllenTV source restored. Next: npm install && npm run dev");
