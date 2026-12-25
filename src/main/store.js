const fs = require("fs");
const path = require("path");
const { app } = require("electron");

function dir() {
  const d = path.join(app.getPath("userData"), "zeus-pro");
  fs.mkdirSync(d, { recursive: true });
  return d;
}

function file() {
  return path.join(dir(), "state.json");
}

const defaults = () => ({
  activeProfile: "fps",
  profiles: {
    plano: preset("Flat", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], { surround: 0.35, bass: 0 }),
    fps: preset("FPS / Footsteps", [-2, -1, 1, 3, 2, 4, 5, 3, 1, -1], { surround: 0.72, bass: -2 }),
    musica: { ...preset("Music", [4.734, 4.475, 2.959, -2.016, -0.143, 2.202, -0.182, -3.104, -0.368, -2.11], { surround: 0.4, bass: 3 }), frequencies: [10, 21.6, 46.6, 100.7, 217.5, 469.6, 1014, 2189.7, 4728.5, 10211] },
    filme: preset("Movie / 7.1", [3, 2, 1, 0, 0, 1, 2, 2, 1, 0], { surround: 0.88, bass: 4 }),
    voz: preset("Voice / Chat", [-4, -3, -1, 2, 4, 5, 3, 1, 0, -2], { surround: 0.25, bass: -3 }),
    bass: preset("Bass Boost", [8, 6, 4, 1, 0, -1, 0, 1, 2, 3], { surround: 0.45, bass: 7 }),
    competitivo: preset("Competitive", [-3, -2, 0, 2, 3, 6, 5, 2, 0, -2], { surround: 0.8, bass: -4 }),
  },
  mic: {
    gainDb: 6,
    highpassHz: 80,
    presenceDb: 3,
    noiseSuppress: true,
    sidetone: 0.15,
    mute: false,
  },
  lighting: {
    mode: "cycle",
    color: "#e10600",
    speed: 0.45,
    brightness: 0.8,
  },
  surround: {
    enabled: true,
    amount: 0.7,
    rearDelayMs: 14,
    crossfeed: 0.28,
    center: 0.55,
    lfe: 0.35,
  },
  master: {
    preampDb: -6,
    limiter: true,
  },
  ui: {
    launchMinimized: false,
    startWithWindows: false,
    alwaysOnTop: false,
  },
  battery: {
    sessionStartedAt: Date.now(),
    hours24g: 18,
    hoursBt: 22,
  },
});

function preset(name, bands, extra) {
  return {
    name,
    bands,
    surround: extra.surround,
    bass: extra.bass,
  };
}

function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(file(), "utf8"));
    return { ...defaults(), ...raw, profiles: { ...defaults().profiles, ...(raw.profiles || {}) } };
  } catch {
    const s = defaults();
    save(s);
    return s;
  }
}

function save(state) {
  fs.writeFileSync(file(), JSON.stringify(state, null, 2), "utf8");
}

module.exports = { load, save, dir, defaults };
