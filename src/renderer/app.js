const BANDS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const PAGES = [
  ["painel", "Painel"],
  ["eq", "Equalizador"],
  ["surround", "Surround 7.1"],
  ["mic", "Microfone"],
  ["luz", "Iluminação"],
  ["mixer", "Mixer"],
  ["controles", "Controles"],
  ["diag", "Diagnóstico"],
];

let state, audio, usb, apo, page = "painel";

const $ = (id) => document.getElementById(id);

function modeLabel(m) {
  return { "24ghz": "2.4 GHz (dongle)", bluetooth: "Bluetooth 5.2", usb: "USB-C cabo", unknown: "Wireless" }[m] || m;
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
    ? `Conectado · ${modeLabel(z.render?.mode)}`
    : "Headset não detectado";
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
    header("Painel", "Redragon Zeus Pro H510-PRO preto sem fio 7.1");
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
              <div class="kv"><span>Modo</span><b>${modeLabel(z.render?.mode)}</b></div>
              <div class="kv"><span>Saída</span><b>${z.render?.name || "—"}</b></div>
              <div class="kv"><span>Microfone</span><b>${z.capture?.name || "—"}</b></div>
              <div class="kv"><span>Chipset dongle</span><b>Weltrend 040B:0897</b></div>
              <div class="btn row">
                <button class="btn primary" id="btnDefault">Tornar padrão</button>
                <button class="btn" id="btnMute">${z.render?.mute ? "Desmutar" : "Mutar"} fone</button>
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <h2>BATERIA 750 mAh</h2>
          <div style="font-size:42px;font-weight:700">${pct}%</div>
          <p class="help">Estimativa da sessão (o dongle USB de áudio não reporta carga HID). Autonomia típica: 18 h em 2.4 GHz, ~22 h em Bluetooth. Carga ~3 h via USB-C.</p>
          <div class="kv"><span>Sessão</span><b>${fmtHours(Date.now() - (state.battery.sessionStartedAt || Date.now()))}</b></div>
          <button class="btn" id="btnBatt" style="margin-top:12px">Zerar sessão (headset cheio)</button>
        </div>
        <div class="card">
          <h2>VOLUME</h2>
          <div class="kv"><span>Fone</span><b id="volL">${Math.round(z.render?.volume || 0)}%</b></div>
          <input type="range" min="0" max="100" value="${z.render?.volume || 0}" id="vol" />
          <div class="kv" style="margin-top:16px"><span>Microfone</span><b>${Math.round(z.capture?.volume || 0)}%</b></div>
          <input type="range" min="0" max="100" value="${z.capture?.volume || 0}" id="micVol" />
          <p class="help" style="margin-top:12px">O H510-PRO tem GET_CUR de volume quebrado no USB. Este suite grava o valor em cache e usa SET — o mesmo quirk corrigido no Linux 6.x.</p>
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
    header("Equalizador 10 bandas", "Drivers 53 mm · 20 Hz–20 kHz · 17 Ω");
    const p = state.profiles[state.activeProfile];
    view.innerHTML = `
      <div class="card">
        <h2>PERFIS</h2>
        <div class="presets" id="presets">
          ${Object.entries(state.profiles).map(([id, pr]) =>
            `<button data-id="${id}" class="${id === state.activeProfile ? "active" : ""}">${pr.name}</button>`
          ).join("")}
        </div>
        <div class="eq">
          ${BANDS.map((f, i) => `
            <label>${f < 1000 ? f : f / 1000 + "k"}
              <input type="range" min="-12" max="12" step="0.5" value="${p.bands[i]}" data-i="${i}" />
            </label>`).join("")}
        </div>
        <div class="kv"><span>Pré-amp</span><b>${state.master.preampDb} dB</b></div>
        <input type="range" min="-12" max="0" step="0.5" value="${state.master.preampDb}" id="pre" />
        <p class="help" style="margin-top:12px">${apo?.installed
          ? "Equalizer APO detectado — o EQ entra em todas as aplicações."
          : "Instale o Equalizer APO para aplicar o EQ em todo o Windows. Sem ele, perfis ficam salvos e o volume/mixer já funcionam."}</p>
        <div class="btn row">
          <button class="btn primary" id="applyEq">Aplicar no sistema</button>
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
    header("Surround virtual 7.1", "O H510-PRO é stereo físico (2×53 mm). O 7.1 é espacialização para fone.");
    const s = state.surround;
    view.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h2>MOTOR ESPACIAL</h2>
          <label class="help"><input type="checkbox" id="sOn" ${s.enabled ? "checked" : ""} /> Ativar virtualizador 7.1</label>
          <div class="kv"><span>Imersão</span><b>${Math.round(s.amount * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${s.amount}" id="sAmt" />
          <div class="kv"><span>Atraso traseiro</span><b>${s.rearDelayMs} ms</b></div>
          <input type="range" min="4" max="28" value="${s.rearDelayMs}" id="sDel" />
          <div class="kv"><span>Crossfeed</span><b>${Math.round(s.crossfeed * 100)}%</b></div>
          <input type="range" min="0" max="0.6" step="0.01" value="${s.crossfeed}" id="sXf" />
          <div class="kv"><span>Centro / passos</span><b>${Math.round(s.center * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${s.center}" id="sC" />
          <div class="kv"><span>LFE / graves</span><b>${Math.round(s.lfe * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${s.lfe}" id="sL" />
        </div>
        <div class="card">
          <h2>TESTE DE CANAIS</h2>
          <p class="help">Toque cada posição. No Zeus Pro o “7.1” vira imagem binaural (frente, centro, laterais, traseira).</p>
          <div class="btn row" id="tests">
            ${["FL","FR","C","LFE","SL","SR","BL","BR"].map((c) => `<button class="btn" data-c="${c}">${c}</button>`).join("")}
            <button class="btn primary" data-c="sweep">Varredura</button>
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
    header("Microfone", "Boom destacável · −42 dB · 100 Hz–10 kHz · cancelamento passivo");
    const m = state.mic;
    view.innerHTML = `
      <div class="card">
        <div class="kv"><span>Ganho</span><b>${m.gainDb} dB</b></div>
        <input type="range" min="0" max="24" value="${m.gainDb}" id="g" />
        <div class="kv"><span>High-pass</span><b>${m.highpassHz} Hz</b></div>
        <input type="range" min="40" max="160" value="${m.highpassHz}" id="hp" />
        <div class="kv"><span>Presença</span><b>${m.presenceDb} dB</b></div>
        <input type="range" min="-3" max="9" value="${m.presenceDb}" id="pr" />
        <div class="kv"><span>Sidetone (monitor)</span><b>${Math.round(m.sidetone * 100)}%</b></div>
        <input type="range" min="0" max="1" step="0.01" value="${m.sidetone}" id="st" />
        <p class="help" style="margin-top:12px">Mute físico no headset tem prioridade. Atalho do suite: Ctrl+Shift+M. Se o mic vier baixo, suba o ganho aqui e no Windows (o dongle XiiSound às vezes inicia conservador).</p>
        <div class="btn row">
          <button class="btn" id="muteMic">${audio?.status?.zeus?.capture?.mute ? "Desmutar mic" : "Mutar mic"}</button>
          <button class="btn primary" id="rec">Teste de 3 segundos</button>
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
    header("Iluminação 4 cores", "LED no copo — o dongle 040B:0897 é USB-áudio, RGB fica no MCU do headset");
    const l = state.lighting;
    view.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h2>ESTÚDIO</h2>
          <div class="presets">
            ${["cycle","breath","static","off"].map((m) =>
              `<button class="${l.mode === m ? "active" : ""}" data-m="${m}">${m}</button>`
            ).join("")}
          </div>
          <input type="color" id="col" value="${l.color}" style="width:100%;height:40px;background:transparent;border:0" />
          <div class="swatch" id="sw"></div>
          <div class="kv"><span>Velocidade</span><b>${Math.round(l.speed * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${l.speed}" id="sp" />
          <div class="kv"><span>Brilho</span><b>${Math.round(l.brightness * 100)}%</b></div>
          <input type="range" min="0" max="1" step="0.01" value="${l.brightness}" id="br" />
        </div>
        <div class="card">
          <h2>NO HARDWARE</h2>
          <p class="help">No Zeus Pro preto, o ciclo de 4 cores (vermelho, azul, roxo, verde) e o 7.1 são acionados pelos botões do copo — não há relatório HID RGB publicado no receptor XiiSound. O estúdio aqui sincroniza a UI, o overlay e lembra o modo que você deixou no headset.</p>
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
    header("Mixer por aplicativo", "Sessões WASAPI no dispositivo padrão");
    view.innerHTML = `<div class="card"><p class="help">Carregando sessões…</p></div>`;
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
          ${rows.length ? "" : "<p class='help'>Nenhuma sessão de áudio ativa.</p>"}
        </div>`;
      view.querySelectorAll("input").forEach((el) => {
        el.onchange = () => window.zeus.sessionVolume(Number(el.dataset.pid), Number(el.value));
      });
    }).catch((e) => {
      view.innerHTML = `<div class="card"><p class="help">${e.message}</p></div>`;
    });
  }

  if (page === "controles") {
    header("Controles do H510-PRO", "Mapa físico do Zeus Pro preto sem fio");
    view.innerHTML = `
      <div class="controls">
        ${[
          ["Liga / modo", "Segure o power: liga. Toque: 2.4 GHz (“Game mode”) ↔ Bluetooth."],
          ["Volume + / −", "No copo. No máximo o headset emite o bipe “du-dong”."],
          ["Mute do mic", "Botão no boom ou no copo (conforme revisão). LED do mic apaga."],
          ["RGB / 7.1", "Cicla as 4 cores e o efeito 7.1 onboard quando existir na revisão."],
          ["Dongle USB", "LED fixo = pareado. Piscando = à espera. VID/PID 040B:0897."],
          ["USB-C", "Carga 5 V / 500 mA (~3 h). Pode usar cabo para áudio USB na revisão tri-mode."],
        ].map(([t, d]) => `<div class="ctrl"><b>${t}</b><span class="help">${d}</span></div>`).join("")}
      </div>
      <div class="card" style="margin-top:16px">
        <h2>ATALHOS DO SUITE</h2>
        <div class="kv"><span>Abrir / esconder</span><b>Ctrl + Shift + Z</b></div>
        <div class="kv"><span>Mute mic</span><b>Ctrl + Shift + M</b></div>
        <div class="kv"><span>Volume</span><b>Ctrl + Shift + ↑ / ↓</b></div>
      </div>`;
  }

  if (page === "diag") {
    header("Diagnóstico", "USB, WASAPI e Equalizer APO");
    const devices = audio?.status?.devices || [];
    view.innerHTML = `
      <div class="grid cols-2">
        <div class="card">
          <h2>ENDPOINTS WINDOWS</h2>
          <table>${devices.map((d) => `<tr><td>${d.flow}</td><td>${d.name}</td><td>${d.zeus ? "H510" : ""}</td></tr>`).join("")}</table>
        </div>
        <div class="card">
          <h2>PnP / DONGLE</h2>
          <p class="help">Dongle visto: ${usb?.dongle ? "sim" : "não"} · ${usb?.chipset || ""} · ${usb?.vidPid || ""}</p>
          <table>${(usb?.devices || []).slice(0, 12).map((d) => `<tr><td>${d.name}</td><td>${d.status}</td></tr>`).join("")}</table>
          <p class="help" style="margin-top:12px">Equalizer APO: ${apo?.installed ? "instalado em " + apo.root : "não instalado"}</p>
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
