const fs = require("fs");
const path = require("path");
const os = require("os");

const BANDS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

function apoRoot() {
  const p = process.env["ProgramFiles"] || "C:\\Program Files";
  return path.join(p, "EqualizerAPO");
}

function installed() {
  return fs.existsSync(path.join(apoRoot(), "config", "config.txt"));
}

function suiteFile() {
  return path.join(apoRoot(), "config", "zeus-pro.txt");
}

function render(state) {
  const profile = state.profiles[state.activeProfile] || state.profiles.fps;
  const bands = profile.bands || BANDS.map(() => 0);
  const pre = state.master?.preampDb ?? -6;
  const s = state.surround || {};
  const mic = state.mic || {};
  const graphic = BANDS.map((f, i) => `${f} ${Number(bands[i] || 0).toFixed(2)}`).join("; ");
  const amount = s.enabled ? Number(s.amount || 0) : 0;
  const delay = s.rearDelayMs || 14;
  const xf = (s.crossfeed || 0.28) * amount;
  const lines = [
    "# Gerado pelo Zeus Pro Suite — não edite na mão",
    `Preamp: ${pre.toFixed(1)} dB`,
    `GraphicEQ: ${graphic}`,
  ];
  if (amount > 0.05) {
    lines.push(`Copy: L=${(1 - xf).toFixed(3)}*L+${xf.toFixed(3)}*R R=${(1 - xf).toFixed(3)}*R+${xf.toFixed(3)}*L`);
    lines.push("Channel: L");
    lines.push(`Delay: ${Math.round(delay * amount * 0.35)} ms`);
    lines.push("Channel: R");
    lines.push(`Delay: ${Math.round(delay * amount * 0.12)} ms`);
    const shelf = (s.center || 0.55) * amount * 2;
    lines.push("Channel: all");
    lines.push(`Filter: ON HS Fc 8500 Hz Gain ${(-1.5 * amount).toFixed(2)} dB`);
    lines.push(`Filter: ON PK Fc 3000 Hz Gain ${(shelf * 0.6).toFixed(2)} dB Q 1.1`);
    if ((s.lfe || 0) > 0) {
      lines.push(`Filter: ON LS Fc 90 Hz Gain ${(Number(s.lfe) * amount * 4).toFixed(2)} dB`);
    }
  }
  if (mic.highpassHz) {
    lines.push("# Captura — aplique este bloco no microfone H510-PRO via Editor do Equalizer APO se quiser o chain no mic");
    lines.push(`# Filter: ON HP Fc ${mic.highpassHz} Hz`);
    lines.push(`# Preamp: ${Number(mic.gainDb || 0).toFixed(1)} dB`);
  }
  return lines.join(os.EOL) + os.EOL;
}

function includeLine() {
  return 'Include: zeus-pro.txt';
}

function apply(state) {
  if (!installed()) {
    return { ok: false, installed: false, message: "Equalizer APO não encontrado. O suite controla volume/mixer mesmo assim. Instale o APO para EQ e 7.1 no sistema inteiro." };
  }
  fs.writeFileSync(suiteFile(), render(state), "utf8");
  const cfg = path.join(apoRoot(), "config", "config.txt");
  let text = fs.readFileSync(cfg, "utf8");
  if (!/zeus-pro\.txt/.test(text)) {
    text = includeLine() + os.EOL + text;
    fs.writeFileSync(cfg, text, "utf8");
  }
  return { ok: true, installed: true, file: suiteFile() };
}

module.exports = { BANDS, installed, apply, render, apoRoot };
