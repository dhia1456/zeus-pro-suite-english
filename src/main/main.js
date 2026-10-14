const { app, BrowserWindow, Tray, Menu, ipcMain, globalShortcut, nativeImage, shell } = require("electron");
const path = require("path");
const store = require("./store");
const engine = require("./engine");
const usb = require("./usb");
const apo = require("./apo");

let win;
let tray;
let state = null;

function icon() {
  const png = path.join(__dirname, "..", "renderer", "icon.png");
  return nativeImage.createFromPath(png);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 1024,
    minHeight: 720,
    backgroundColor: "#070709",
    title: "Zeus Pro Suite — H510-PRO",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "..", "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
  win.on("close", (e) => {
    if (!app.isQuiting) {
      e.preventDefault();
      win.hide();
    }
  });
}

function trayMenu() {
  tray = new Tray(icon());
  tray.setToolTip("Zeus Pro Suite");
  tray.on("click", () => {
    if (!win) return;
    win.show();
    win.focus();
  });
  rebuildTray();
}

function rebuildTray() {
  if (!tray) return;
  const p = state?.activeProfile || "fps";
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Abrir Zeus Pro Suite", click: () => win?.show() },
      { type: "separator" },
      { label: `Perfil: ${state?.profiles?.[p]?.name || p}`, enabled: false },
      { label: "Definir como dispositivo padrão", click: async () => {
          const st = await engine.status();
          const id = st.status?.zeus?.render?.id;
          if (id) await engine.setDefault(id);
        } },
      { type: "separator" },
      { label: "Sair", click: () => { app.isQuiting = true; app.quit(); } },
    ])
  );
}

function registerHotkeys() {
  globalShortcut.unregisterAll();
  const bind = (acc, fn) => {
    try { globalShortcut.register(acc, fn); } catch { /* atalho em uso */ }
  };
  bind("CommandOrControl+Shift+Z", () => win?.isVisible() ? win.hide() : win?.show());
  bind("CommandOrControl+Shift+M", async () => {
    const st = await engine.status();
    const cap = st.status?.zeus?.capture;
    if (cap) await engine.mute(cap.id, !cap.mute);
    win?.webContents.send("changed");
  });
  bind("CommandOrControl+Shift+Up", async () => bump(5));
  bind("CommandOrControl+Shift+Down", async () => bump(-5));
}

async function bump(delta) {
  const st = await engine.status();
  const r = st.status?.zeus?.render;
  if (!r) return;
  const next = Math.max(0, Math.min(100, Number(r.volume) + delta));
  await engine.volume(r.id, next);
  win?.webContents.send("changed");
}

function persist() {
  store.save(state);
  rebuildTray();
  try { apo.apply(state); } catch { /* APO opcional */ }
}

app.whenReady().then(() => {
  state = store.load();
  if (!state.battery?.sessionStartedAt) {
    state.battery = { ...state.battery, sessionStartedAt: Date.now() };
  }
  createWindow();
  trayMenu();
  registerHotkeys();
  persist();
});

app.on("will-quit", () => globalShortcut.unregisterAll());
app.on("window-all-closed", (e) => e.preventDefault());

ipcMain.handle("state:get", () => state);
ipcMain.handle("state:set", (_e, next) => {
  state = { ...state, ...next };
  persist();
  return state;
});
ipcMain.handle("audio:status", () => engine.status());
ipcMain.handle("audio:peaks", () => engine.peaks());
ipcMain.handle("audio:sessions", () => engine.sessions());
ipcMain.handle("audio:volume", (_e, id, n) => engine.volume(id, n));
ipcMain.handle("audio:mute", (_e, id, on) => engine.mute(id, on));
ipcMain.handle("audio:default", (_e, id) => engine.setDefault(id));
ipcMain.handle("audio:sessionVolume", (_e, pid, n) => engine.sessionVolume(pid, n));
ipcMain.handle("usb:scan", () => usb.scan());
ipcMain.handle("apo:status", () => ({ installed: apo.installed(), root: apo.apoRoot() }));
ipcMain.handle("apo:apply", () => apo.apply(state));
ipcMain.handle("shell:open", (_e, p) => shell.openPath(p));
ipcMain.handle("battery:reset", () => {
  state.battery.sessionStartedAt = Date.now();
  persist();
  return state;
});
