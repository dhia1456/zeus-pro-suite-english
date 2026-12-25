const BANDS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const PAGES = [
  ["painel", "Dashboard"],
  ["eq", "Equalizer"],
  ["surround", "Surround 7.1"],
  ["mic", "Microphone"],
  ["luz", "Lighting"],
  ["mixer", "Mixer"],
  ["controles", "Controls"],
  ["diag", "Diagnostics"],
];

let state, audio, usb, apo, page = "painel";

const $ = (id) => document.getElementById(id);

function modeLabel(m) {
  return { "24ghz": "2.4 GHz (dongle)", bluetooth: "Bluetooth 5.2", usb: "USB-C wired", unknown: "Wireless" }[m] || m;
}

function fmtHours(ms) {
  const h = ms / 3600000;
  return h.toFixed(1) + " h";
}

function batteryPct() {
  const started = state.battery.sessionStartedAt || Date.now();
  const used = (Date.now() - started) / 3600000;
  const cap = audio?.status?.zeus?.render?.mode === "bluetooth" ? state.battery.hoursBt : state.battery.hours24g;
  return Math.max(0, Math.min(100, Math.round((1 - used / cap) * 100)));
}

function nav() {
  $("nav").innerHTML = PAGES.map(([id, label]) =>
    `<button data-id="${id}" class="${page === id ? "active" : ""}">${label}</button>`
  ).join("");
  $("nav").onclick = (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    page = id;
    nav();
    render();
  };
}

async function refresh() {
  const [st, us, ap, ss] = await Promise.all([
    window.zeus.status().catch((e) => ({ ok: false, error: e.message })),
    window.zeus.usb().catch(() => ({ devices: [] })),
    window.zeus.apoStatus(),
    window.zeus.getState(),
  ]);
  audio = st;
  usb = us;
  apo = ap;
  state = ss;
  const z = audio?.status?.zeus;
  $("sideStatus").textContent = z?.connected
    ? `Connected · ${modeLabel(z.render?.mode)}`
    : "Headset not detected";
  render();
}

function setPartial(p) {
  return window.zeus.setState(p).then((s) => {
    state = s;
    return window.zeus.apoApply().catch(() => null);
  }).then(() => render());
}

function header(title, sub) {
  $("pageTitle").textContent = title;
  $("pageSub").textContent = sub;
}

function render() {
  const z = audio?.status?.zeus || {};
  const view = $("view");
  if (page === "painel") {
    header("Dashboard", "Redragon Zeus Pro H510-PRO preto sem fio 7.1");
    const pct = batteryPct();
    view.innerHTML = `
      <div class="grid cols-3">
        <div class="card">
          <h2>HEADSET</h2>
          <div class="hero">
            <div class="headset">
              <div class="band"></div>
              <div class="ear l"></div>
              <div class="ear r"></div>
              <div class="led"></div>
              <div class="mic-boom"></div>
            </div>
            <div>
              <div class="badge ${z.connected ? "ok" : "off"}">${z.connected ? "● Online" : "○ Offline"}</div>
              <p style="margin:10px 0 14px;font-size:15px">${z.render?.interface || "H510-PRO Wireless headset"}</p>
              <div class="kv"><span>Mode</span><b>${modeLabel(z.render?.mode)}</b></div>
              <div class="kv"><span>Output</span><b>${z.render?.name || "—"}</b></div>
              <div class="kv"><span>Microphone</span><b>${z.capture?.name || "—"}</b></div>
              <div class="kv"><span>Dongle chipset</span><b>Weltrend 040B:0897</b></div>
              <div class="btn row">
                <button class="btn primary" id="btnDefault">Set as default</button>
                <button class="btn" id="btnMute">${z.render?.mute ? "Unmute" : "Mute"} headset</button>
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <h2>BATTERY 750 mAh</h2>
          <div style="font-size:42px;font-weight:700">${pct}%</div>
          <p class="help">Session estimate (the USB audio dongle does not report HID battery level). Typical battery life: 18 hours on 2.4 GHz, about 22 hours on Bluetooth. Charging takes about 3 hours via USB-C.</p>
          <div class="kv"><span>Session</span><b>${fmtHours(Date.now() - (state.battery.sessionStartedAt || Date.now()))}</b></div>
          <button class="btn" id="btnBatt" style="margin-top:12px">Reset session (headset fully charged)</button>
        </div>
        <div class="card">
          <h2>VOLUME</h2>
          <div class="kv"><span>Headset</span><b id="volL">${Math.round(z.render?.volume || 0)}%</b></div>
          <input type="range" min="0" max="100" value="${z.render?.volume || 0}" id="vol" />
          <div class="kv" style="margin-top:16px"><span>Microphone</span><b>${Math.round(z.capture?.volume || 0)}%</b></div>
          <input type="range" min="0" max="100" value="${z.capture?.volume || 0}" id="micVol" />
          <p class="help" style="margin-top:12px">The H510-PRO has a broken USB volume GET_CUR response. This suite caches the value and uses SET — the same quirk addressed in Linux 6.x.</p>
        </div>
      </div>`;
    $("vol").oninput = async (e) => {
      $("volL").textContent = e.target.value + "%";
      if (z.render?.id) await window.zeus.volume(z.render.id, Number(e.target.value));
    };
    $("micVol").oninput = async (e) => {
      if (z.capture?.id) await window.zeus.volume(z.capture.id, Number(e.target.value));
    };
    $("btnDefault").onclick = async () => {
      if (z.render?.id) await window.zeus.setDefault(z.render.id);
      if (z.capture?.id) await window.zeus.setDefault(z.capture.id);
      await refresh();
    };
    $("btnMute").onclick = async () => {
      if (z.render?.id) await window.zeus.mute(z.render.id, !z.render.mute);
      await refresh();
    };
    $("btnBatt").onclick = async () => { await window.zeus.resetBattery(); await refresh(); };
  }

  if (page === "eq") {
    header("Equalizer 10 bandas", "53 mm drivers · 20 Hz–20 kHz · 17 Ω");
    const p = state.profiles[state.activeProfile];
    const frequencies = p.frequencies || BANDS;
    view.innerHTML = `
      <div class="card">
        <h2>PRESETS</h2>
        <div class="presets" id="presets">
          ${Object.entries(state.profiles).map(([id, pr]) =>
            `<button data-id="${id}" class="${id === state.activeProfile ? "active" : ""}">${pr.name}</button>`
          ).join("")}
        </div>
        <div class="eq">
          ${frequencies.map((f, i) => `
            <label>${f < 1000 ? f : f / 1000 + "k"}
              <input type="range" min="-12" max="12" step="0.5" value="${p.bands[i]}" data-i="${i}" />
            </label>`).join("")}
        </div>
        <div class="kv"><span>Preamp</span><b>${state.master.preampDb} dB</b></div>
        <input type="range" min="-12" max="0" step="0.5" value="${state.master.preampDb}" id="pre" />
        <p class="help" style="margin-top:12px">${apo?.installed
          ? "Equalizer APO detected — EQ is applied to all applications."
          : "Install Equalizer APO to apply EQ throughout Windows. Without it, presets are saved and volume/mixer controls still work."}</p>
        <div class="btn row">
          <button class="btn primary" id="applyEq">Apply system-wide</button>
        </div>
      </div>`;
    $("presets").onclick = (e) => {
      const id = e.target.dataset.id;
      if (id) setPartial({ activeProfile: id });
    };
    view.querySelectorAll(".eq input").forEach((el) => {
      el.oninput = () => {
        const bands = [...state.profiles[state.activeProfile].bands];
        bands[Number(el.dataset.i)] = Number(el.value);
        const profiles = { ...state.profiles, [state.activeProfile]: { ...p, bands } };
        setPartial({ profiles });
      };
    });
    $("pre").oninput = (e) => setPartial({ master: { ...state.master, preampDb: Number(e.target.value) } });
    $("applyEq").onclick = () => window.zeus.apoApply().then(refresh);
  }

  if (page === "surround") {
    header("Virtual 7.1 Surround", "The H510-PRO has physical stereo drivers (2×53 mm). 7.1 is virtual spatialization for headphones.");
    const s = state.surround;
    view.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h2>SPATIAL ENGINE</h2>
          <label class="help"><input type="checkbox" id="sOn" ${s.enabled ? "checked" : ""} /> Enable 7.1 virtualizer</label>
          <div class="kv"><span>Immersion</span><b>${Math.round(s.amount * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${s.amount}" id="sAmt" />
          <div class="kv"><span>Rear delay</span><b>${s.rearDelayMs} ms</b></div>
          <input type="range" min="4" max="28" value="${s.rearDelayMs}" id="sDel" />
          <div class="kv"><span>Crossfeed</span><b>${Math.round(s.crossfeed * 100)}%</b></div>
          <input type="range" min="0" max="0.6" step="0.01" value="${s.crossfeed}" id="sXf" />
          <div class="kv"><span>Center / footsteps</span><b>${Math.round(s.center * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${s.center}" id="sC" />
          <div class="kv"><span>LFE / bass</span><b>${Math.round(s.lfe * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${s.lfe}" id="sL" />
        </div>
        <div class="card">
          <h2>CHANNEL TEST</h2>
          <p class="help">Play each position. On the Zeus Pro, “7.1” is rendered as a binaural sound image (front, center, sides, rear).</p>
          <div class="btn row" id="tests">
            ${["FL","FR","C","LFE","SL","SR","BL","BR"].map((c) => `<button class="btn" data-c="${c}">${c}</button>`).join("")}
            <button class="btn primary" data-c="sweep">Sweep</button>
          </div>
          <p class="help" style="margin-top:16px">Drivers: 53 mm · 111 dB · 20–20 kHz. RF 2.4 GHz 2402–2477 MHz. Alcance ~10 m.</p>
        </div>
      </div>`;
    const upd = (k, v) => setPartial({ surround: { ...state.surround, [k]: v } });
    $("sOn").onchange = (e) => upd("enabled", e.target.checked);
    $("sAmt").oninput = (e) => upd("amount", Number(e.target.value));
    $("sDel").oninput = (e) => upd("rearDelayMs", Number(e.target.value));
    $("sXf").oninput = (e) => upd("crossfeed", Number(e.target.value));
    $("sC").oninput = (e) => upd("center", Number(e.target.value));
    $("sL").oninput = (e) => upd("lfe", Number(e.target.value));
    $("tests").onclick = (e) => { const c = e.target.dataset.c; if (c) playChannel(c); };
  }

  if (page === "mic") {
    header("Microphone", "Detachable boom mic · −42 dB · 100 Hz–10 kHz · passive noise cancellation");
    const m = state.mic;
    view.innerHTML = `
      <div class="card">
        <div class="kv"><span>Gain</span><b>${m.gainDb} dB</b></div>
        <input type="range" min="0" max="24" value="${m.gainDb}" id="g" />
        <div class="kv"><span>High-pass</span><b>${m.highpassHz} Hz</b></div>
        <input type="range" min="40" max="160" value="${m.highpassHz}" id="hp" />
        <div class="kv"><span>Presence</span><b>${m.presenceDb} dB</b></div>
        <input type="range" min="-3" max="9" value="${m.presenceDb}" id="pr" />
        <div class="kv"><span>Sidetone (monitoring)</span><b>${Math.round(m.sidetone * 100)}%</b></div>
        <input type="range" min="0" max="1" step="0.01" value="${m.sidetone}" id="st" />
        <p class="help" style="margin-top:12px">The headset's physical mute takes priority. Suite shortcut: Ctrl+Shift+M. If the mic level is low, increase the gain here and in Windows (the XiiSound dongle sometimes starts at a conservative level).</p>
        <div class="btn row">
          <button class="btn" id="muteMic">${audio?.status?.zeus?.capture?.mute ? "Unmute mic" : "Mute mic"}</button>
          <button class="btn primary" id="rec">3-second test</button>
        </div>
        <audio id="player" controls style="margin-top:14px;width:100%;display:none"></audio>
      </div>`;
    const up = (k, v) => setPartial({ mic: { ...state.mic, [k]: v } });
    $("g").oninput = (e) => up("gainDb", Number(e.target.value));
    $("hp").oninput = (e) => up("highpassHz", Number(e.target.value));
    $("pr").oninput = (e) => up("presenceDb", Number(e.target.value));
    $("st").oninput = (e) => up("sidetone", Number(e.target.value));
    $("muteMic").onclick = async () => {
      const cap = audio?.status?.zeus?.capture;
      if (cap) await window.zeus.mute(cap.id, !cap.mute);
      await refresh();
    };
    $("rec").onclick = () => recTest();
  }

  if (page === "luz") {
    header("Lighting 4 cores", "Ear-cup LED — dongle 040B:0897 is USB audio; RGB is controlled by the headset MCU");
    const l = state.lighting;
    view.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h2>STUDIO</h2>
          <div class="presets">
            ${["cycle","breath","static","off"].map((m) =>
              `<button class="${l.mode === m ? "active" : ""}" data-m="${m}">${m}</button>`
            ).join("")}
          </div>
          <input type="color" id="col" value="${l.color}" style="width:100%;height:40px;background:transparent;border:0" />
          <div class="swatch" id="sw"></div>
          <div class="kv"><span>Speed</span><b>${Math.round(l.speed * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${l.speed}" id="sp" />
          <div class="kv"><span>Brightness</span><b>${Math.round(l.brightness * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${l.brightness}" id="br" />
        </div>
        <div class="card">
          <h2>ON THE HEADSET</h2>
          <p class="help">On the black Zeus Pro, the 4-color cycle (red, blue, purple, green) and 7.1 are controlled by the ear-cup buttons — the XiiSound receiver has no publicly documented RGB HID report. This studio keeps the UI and overlay in sync and remembers the mode selected on the headset.</p>
        </div>
      </div>`;
    paintLed();
    view.querySelector(".presets").onclick = (e) => {
      if (e.target.dataset.m) setPartial({ lighting: { ...l, mode: e.target.dataset.m } });
    };
    $("col").oninput = (e) => setPartial({ lighting: { ...l, color: e.target.value } });
    $("sp").oninput = (e) => setPartial({ lighting: { ...l, speed: Number(e.target.value) } });
    $("br").oninput = (e) => setPartial({ lighting: { ...l, brightness: Number(e.target.value) } });
  }

  if (page === "mixer") {
    header("Per-app mixer", "WASAPI sessions on the default device");
    view.innerHTML = `<div class="card"><p class="help">Loading sessions…</p></div>`;
    window.zeus.sessions().then((res) => {
      const rows = (res.sessions || []).filter((s) => s.process);
      view.innerHTML = `
        <div class="card">
          <table>
            <thead><tr><th>App</th><th>PID</th><th>Volume</th></tr></thead>
            <tbody>
              ${rows.map((s) => `<tr>
                <td>${s.process}</td><td>${s.pid}</td>
                <td><input type="range" min="0" max="100" value="${s.volume}" data-pid="${s.pid}" /></td>
              </tr>`).join("")}
            </tbody>
          </table>
          ${rows.length ? "" : "<p class='help'>No active audio sessions.</p>"}
        </div>`;
      view.querySelectorAll("input").forEach((el) => {
        el.onchange = () => window.zeus.sessionVolume(Number(el.dataset.pid), Number(el.value));
      });
    }).catch((e) => {
      view.innerHTML = `<div class="card"><p class="help">${e.message}</p></div>`;
    });
  }

  if (page === "controles") {
    header("Controls do H510-PRO", "Physical controls on the black wireless Zeus Pro");
    view.innerHTML = `
      <div class="controls">
        ${[
          ["Power / mode", "Press and hold Power to turn on. Press once to switch between 2.4 GHz (“Game mode”) and Bluetooth."],
          ["Volume + / −", "On the ear cup. At maximum volume, the headset plays a “du-dong” beep."],
          ["Mic mute", "Button on the boom or ear cup (depending on revision). The mic LED turns off."],
          ["RGB / 7.1", "Cycles through the 4 colors and the onboard 7.1 effect, if supported by your revision."],
          ["USB dongle", "Solid LED = paired. Blinking = waiting. VID/PID 040B:0897."],
          ["USB-C", "5 V / 500 mA charging (about 3 hours). The tri-mode revision may also support USB audio over cable."],
        ].map(([t, d]) => `<div class="ctrl"><b>${t}</b><span class="help">${d}</span></div>`).join("")}
      </div>
      <div class="card" style="margin-top:16px">
        <h2>SUITE SHORTCUTS</h2>
        <div class="kv"><span>Show / hide</span><b>Ctrl + Shift + Z</b></div>
        <div class="kv"><span>Mute mic</span><b>Ctrl + Shift + M</b></div>
        <div class="kv"><span>Volume</span><b>Ctrl + Shift + ↑ / ↓</b></div>
      </div>`;
  }

  if (page === "diag") {
    header("Diagnostics", "USB, WASAPI, and Equalizer APO");
    const devices = audio?.status?.devices || [];
    view.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h2>WINDOWS ENDPOINTS</h2>
          <table>${devices.map((d) => `<tr><td>${d.flow}</td><td>${d.name}</td><td>${d.zeus ? "H510" : ""}</td></tr>`).join("")}</table>
        </div>
        <div class="card">
          <h2>PnP / DONGLE</h2>
          <p class="help">Dongle detected: ${usb?.dongle ? "yes" : "no"} · ${usb?.chipset || ""} · ${usb?.vidPid || ""}</p>
          <table>${(usb?.devices || []).slice(0, 12).map((d) => `<tr><td>${d.name}</td><td>${d.status}</td></tr>`).join("")}</table>
          <p class="help" style="margin-top:12px">Equalizer APO: ${apo?.installed ? "installed at " + apo.root : "no instalado"}</p>
        </div>
      </div>`;
  }
}

function paintLed() {
  const sw = $("sw");
  if (!sw) return;
  const l = state.lighting;
  sw.style.background = l.mode === "off" ? "#111" : l.color;
  sw.style.opacity = String(0.3 + l.brightness * 0.7);
  document.querySelector(".led")?.style && (document.querySelector(".led").style.background = l.color);
}

let audioCtx;
function playChannel(ch) {
  audioCtx = audioCtx || new AudioContext();
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  const p = audioCtx.createStereoPanner();
  o.type = ch === "LFE" ? "sine" : "triangle";
  o.frequency.value = ch === "LFE" ? 60 : ch === "C" ? 440 : 520;
  const pan = { FL: -1, SL: -0.7, BL: -0.45, C: 0, LFE: 0, FR: 1, SR: 0.7, BR: 0.45, sweep: 0 }[ch] || 0;
  p.pan.value = pan;
  g.gain.value = 0.08;
  o.connect(g); g.connect(p); p.connect(audioCtx.destination);
  o.start();
  if (ch === "sweep") {
    p.pan.setValueAtTime(-1, audioCtx.currentTime);
    p.pan.linearRampToValueAtTime(1, audioCtx.currentTime + 1.6);
    o.stop(audioCtx.currentTime + 1.6);
  } else o.stop(audioCtx.currentTime + 0.45);
}

async function recTest() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    const url = URL.createObjectURL(new Blob(chunks));
    const a = $("player");
    a.src = url; a.style.display = "block"; a.play();
  };
  rec.start();
  setTimeout(() => rec.stop(), 3000);
}

async function tickPeaks() {
  try {
    const p = await window.zeus.peaks();
    const z = audio?.status?.zeus;
    const play = (p.peaks || []).find((x) => x.id === z?.render?.id);
    const mic = (p.peaks || []).find((x) => x.id === z?.capture?.id);
    $("mPlay").style.width = Math.min(100, (play?.peak || 0) * 140) + "%";
    $("mMic").style.width = Math.min(100, (mic?.peak || 0) * 140) + "%";
  } catch { /* motor ocupado */ }
}

window.zeus.onChanged(() => refresh());
nav();
refresh();
setInterval(tickPeaks, 180);
setInterval(refresh, 4000);
