import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (file) => readFileSync(file, "utf8");
const manifest = JSON.parse(read("manifest.json"));
const packageJson = JSON.parse(read("package.json"));
const requiredManifestFields = ["name", "version", "minAppVersion", "author"];
const semver = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

for (const field of requiredManifestFields) {
  assert.equal(typeof manifest[field], "string", `manifest.json: ${field} must be a string`);
  assert.notEqual(manifest[field].trim(), "", `manifest.json: ${field} must not be empty`);
}

for (const field of ["version", "minAppVersion"]) {
  assert.match(manifest[field], semver, `manifest.json: ${field} must be a semantic version`);
}

assert.equal(
  manifest.fundingUrl,
  "https://ko-fi.com/vforge",
  "manifest.json: fundingUrl must point to the Scanline support page",
);
assert.equal(packageJson.version, manifest.version, "package.json and manifest.json versions must match");
assert.equal(packageJson.license, "MIT", "package.json must declare the MIT license");
assert.notEqual(packageJson.private, true, "package.json must remain publishable");

for (const file of ["theme.css", "README.md", "LICENSE", "screenshot.png"]) {
  assert.ok(existsSync(file), `Missing required repository file: ${file}`);
}

const css = read("theme.css");
assert.match(css, /\.theme-dark\s*\{/, "theme.css must define .theme-dark variables");
assert.match(css, /\.theme-light\s*\{/, "theme.css must define .theme-light variables");
assert.match(css, /--background-primary\s*:/, "theme.css must define --background-primary");

const readme = read("README.md");
const localImagePaths = [
  ...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g),
  ...readme.matchAll(/<img\s+[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi),
].map((match) => match[1]).filter((path) => !/^(?:https?:|data:)/i.test(path));

for (const path of localImagePaths) {
  assert.ok(existsSync(resolve(path)), `README.md references a missing image: ${path}`);
}

console.log("Theme manifest, structure, and README asset references are valid.");
