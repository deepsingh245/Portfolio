const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "node_modules", "tech-stack-icons", "dist", "index.js"), "utf8");
const start = source.indexOf("var f=");
const end = source.indexOf(";var h=f", start);
if (start < 0 || end < 0) throw new Error("Unexpected tech-stack-icons package format");
const icons = vm.runInNewContext(source.slice(start, end) + ";f");
const profile = fs.readFileSync(path.join(root, "src", "data", "profile.ts"), "utf8").replace(/^\s*\/\/.*$/gm, "");
const names = new Set([...profile.matchAll(/(?:rating:\s*[\d.]+,\s*icon:\s*)"([^"]+)"/g)].map((match) => match[1]));
// Keep URLs issued before the optional PostgreSQL skill was hidden resolvable in a running dev server.
names.add("postgresql");
const packageNames = { cpp: "c++" };
const out = path.join(root, "src", "assets", "tech");
fs.mkdirSync(out, { recursive: true });
for (const name of names) {
  for (const variant of ["light", "dark"]) {
    const svg = icons[packageNames[name] ?? name]?.svg?.[variant];
    if (!svg) throw new Error(`Missing ${name} ${variant} icon`);
    fs.writeFileSync(path.join(out, `${name}-${variant}.svg`), svg);
  }
}
console.log(`Extracted ${names.size} icons in two variants`);
