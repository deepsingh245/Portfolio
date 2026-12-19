const fs = require("node:fs");
const path = require("node:path");

const assets = path.join(__dirname, "..", "dist", "assets");
const maps = fs.readdirSync(assets).filter((name) => name.endsWith(".js.map"));

for (const name of maps) {
  const map = JSON.parse(fs.readFileSync(path.join(assets, name), "utf8"));
  const packages = new Map();
  const sources = map.sources.map((source, index) => {
    const bytes = Buffer.byteLength(map.sourcesContent?.[index] ?? "");
    const packageName = source.match(/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)/)?.[1] ?? "app";
    packages.set(packageName, (packages.get(packageName) ?? 0) + bytes);
    return { source, bytes };
  });

  console.log(name);
  console.log("Largest packages by source bytes:");
  console.table([...packages].sort((a, b) => b[1] - a[1]).slice(0, 15));
  console.log("Largest modules by source bytes:");
  console.table(sources.sort((a, b) => b.bytes - a.bytes).slice(0, 15));
}
