# Development

## Project structure

```
src/main/          Electron main process (IPC, tray, shortcuts, APO)
src/renderer/      User interface
src/preload.js
native/AudioEngine.cs   WASAPI / Core Audio engine (COM vtable x64)
native/AudioEngine.exe  Generated binary (`npm run engine`)
build/             Installer icon
scripts/           Electron post-install script
```

`AudioEngine.exe` enumerates endpoints, volume, mute, default device (IPolicyConfig), and audio peaks. It identifies the Zeus Pro by the `H510-PRO` name, XIISOUND, or VID/PID `040B:0897`.

## Commands

```bat
npm install
npm run engine
npm start
npm run dist
```

`npm run dist` packages the app with electron-builder (NSIS x64) into `dist\\ZeusProSuite-Setup-1.0.0.exe`. The native engine is placed at `resources\\native\\AudioEngine.exe` in the installed app.

## Build requirements

- Node.js 18+
- 64-bit Windows
- .NET Framework 4 `csc.exe` compiler (`npm run engine`)
- Internet connection on first build (Electron cache)

## Technical notes

- .NET 4 managed COM fails on this chipset; the engine calls the vtable directly.
- `PROPVARIANT` is 24 bytes on x64.
- RGB commands are not sent to the dongle: there is no documented HID protocol on the XiiSound receiver.
