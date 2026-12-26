// Every skill's `name` follows the agentskills rule and equals the directory
// install.mjs copies it into (wicked-vault-<dir>); a strict host drops it otherwise.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const skills = new URL("../skills/wicked-vault/", import.meta.url);
const dirs = readdirSync(skills).filter((d) => !d.startsWith("."));
assert.ok(dirs.length > 0, "no skills found");
for (const dir of dirs) {
  const text = readFileSync(new URL(`${dir}/SKILL.md`, skills), "utf8");
  const name = /^---\r?\n[\s\S]*?^name: (.+?)\r?$/m.exec(text)?.[1];
  assert.equal(name, `wicked-vault-${dir}`);
  assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
}
console.log(`skill names: OK (${dirs.length})`);
