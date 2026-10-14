const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("zeus", {
  getState: () => ipcRenderer.invoke("state:get"),
  setState: (s) => ipcRenderer.invoke("state:set", s),
  status: () => ipcRenderer.invoke("audio:status"),
  peaks: () => ipcRenderer.invoke("audio:peaks"),
  sessions: () => ipcRenderer.invoke("audio:sessions"),
  volume: (id, n) => ipcRenderer.invoke("audio:volume", id, n),
  mute: (id, on) => ipcRenderer.invoke("audio:mute", id, on),
  setDefault: (id) => ipcRenderer.invoke("audio:default", id),
  sessionVolume: (pid, n) => ipcRenderer.invoke("audio:sessionVolume", pid, n),
  usb: () => ipcRenderer.invoke("usb:scan"),
  apoStatus: () => ipcRenderer.invoke("apo:status"),
  apoApply: () => ipcRenderer.invoke("apo:apply"),
  open: (p) => ipcRenderer.invoke("shell:open", p),
  resetBattery: () => ipcRenderer.invoke("battery:reset"),
  onChanged: (fn) => ipcRenderer.on("changed", fn),
});
