const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

function exe() {
  const packed = path.join(process.resourcesPath || "", "native", "AudioEngine.exe");
  const dev = path.join(__dirname, "..", "..", "native", "AudioEngine.exe");
  if (fs.existsSync(packed)) return packed;
  if (fs.existsSync(dev)) return dev;
  throw new Error("AudioEngine.exe não encontrado. Compile com npm run engine");
}

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(exe(), args, { windowsHide: true });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d.toString("utf8")));
    child.stderr.on("data", (d) => (err += d.toString("utf8")));
    child.on("error", reject);
    child.on("close", () => {
      try {
        const json = JSON.parse(out.trim() || "{}");
        if (json.ok === false) reject(new Error(json.error || err || "falha no motor de áudio"));
        else resolve(json);
      } catch (e) {
        reject(new Error(err || out || e.message));
      }
    });
  });
}

module.exports = {
  status: () => run(["status"]),
  list: () => run(["list"]),
  peaks: () => run(["peaks"]),
  sessions: () => run(["sessions"]),
  volume: (id, n) => run(["volume", id, String(n)]),
  mute: (id, on) => run(["mute", id, on ? "1" : "0"]),
  setDefault: (id) => run(["default", id]),
  sessionVolume: (pid, n) => run(["session-volume", String(pid), String(n)]),
};
