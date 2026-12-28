import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const src = "public/media-src";
if (!existsSync(src)) process.exit(0);

for (const name of readdirSync(src)) {
  if (!name.endsWith(".b64")) continue;
  const file = basename(name, ".b64");
  const dest = file === "og.jpg" ? join("public", file) : join("public", "media", file);
  if (existsSync(dest)) continue;
  mkdirSync(join(dest, ".."), { recursive: true });
  writeFileSync(dest, Buffer.from(readFileSync(join(src, name), "utf8"), "base64"));
}
