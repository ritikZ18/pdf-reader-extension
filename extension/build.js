#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const webpack = require("webpack");
const archiver = require("archiver");
const configFactory = require("./webpack.config.js");

const root = __dirname;
const args = new Set(process.argv.slice(2));
const targetArg = [...args].find((arg) => arg.startsWith("--target="));
const requestedTarget = targetArg ? targetArg.split("=")[1] : "chrome";
const targets = requestedTarget === "all" ? ["chrome", "edge"] : [requestedTarget];
const validTargets = new Set(["chrome", "edge"]);
const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

function runWebpack(target) {
  const config = configFactory({ target }, { mode: "production" });
  return new Promise((resolve, reject) => {
    webpack(config, (err, stats) => {
      if (err) return reject(err);
      const info = stats.toJson();
      if (stats.hasErrors()) return reject(new Error(info.errors.map((e) => e.message || e).join("\n")));
      if (stats.hasWarnings()) console.warn(info.warnings.map((w) => w.message || w).join("\n"));
      console.log(stats.toString({ colors: true, chunks: false, modules: false }));
      resolve();
    });
  });
}

function zipDirectory(sourceDir, outPath) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const output = fs.createWriteStream(outPath);
    const archive = archiver("zip", { zlib: { level: 9 } });
    output.on("close", resolve);
    archive.on("error", reject);
    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

(async () => {
  for (const target of targets) {
    if (!validTargets.has(target)) {
      throw new Error(`Unknown target '${target}'. Use chrome, edge, or all.`);
    }

    await runWebpack(target);
    const buildDir = path.join(root, "build", target);
    const zipPath = path.join(root, "dist", `zero-pdf-${target}-v${packageJson.version}.zip`);
    await zipDirectory(buildDir, zipPath);
    console.log(`Created ${path.relative(root, zipPath)}`);
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
