const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..", "node_modules", "electron");
const dist = path.join(root, "dist", "electron.exe");
const pathTxt = path.join(root, "path.txt");
fs.writeFileSync(pathTxt, "electron.exe");
if (fs.existsSync(dist)) process.exit(0);
const install = path.join(root, "install.js");
if (fs.existsSync(install)) {
  const r = spawnSync(process.execPath, [install], { stdio: "inherit", cwd: root, env: process.env });
  if (r.status) process.exit(r.status);
}
fs.writeFileSync(pathTxt, "electron.exe");
