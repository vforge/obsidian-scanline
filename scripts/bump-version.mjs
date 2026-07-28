import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const bump = process.argv[2];
assert.ok(["major", "minor", "patch"].includes(bump), "Usage: node scripts/bump-version.mjs <major|minor|patch>");

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const writeJson = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
const manifest = readJson("manifest.json");
const packageJson = readJson("package.json");

assert.equal(packageJson.version, manifest.version, "package.json and manifest.json versions must match before a release");
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(manifest.version);
assert.ok(match, `Cannot ${bump} non-stable version: ${manifest.version}`);

let [major, minor, patch] = match.slice(1).map(Number);
if (bump === "major") {
  major += 1;
  minor = 0;
  patch = 0;
} else if (bump === "minor") {
  minor += 1;
  patch = 0;
} else {
  patch += 1;
}

const version = `${major}.${minor}.${patch}`;
manifest.version = version;
packageJson.version = version;
writeJson("manifest.json", manifest);
writeJson("package.json", packageJson);
console.log(version);
