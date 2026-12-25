# Zeus Pro Suite

Control software for the **Redragon Zeus Pro H510-PRO** (black, wireless, 7.1).

Detects the headset through the WASAPI endpoint `H510-PRO Wireless headset` and USB dongle **040B:0897** (Weltrend / XiiSound). Controls volume, mute, default device, per-app mixer, 10-band equalizer, virtual 7.1 surround, microphone, profiles, and diagnostics.

> This is not official Redragon software. The dongle is a USB audio device (not HID RGB): the four lighting colors and some onboard 7.1 functions are controlled using the headset's ear-cup buttons.

## Install (Windows)

1. Download **ZeusProSuite-Setup-1.0.0.exe** from [Releases](https://github.com/dorrigro/zeus-pro-suite/releases).
2. Run the installer (per-user installation, with Desktop and Start Menu shortcuts).
3. Turn on the headset with the 2.4 GHz dongle connected.
4. Optional: install [Equalizer APO](https://sourceforge.net/projects/equalizerapo/) and select the `H510-PRO Wireless headset` device to apply EQ/7.1 system-wide.

Windows SmartScreen may display a warning because the installer is not code-signed. Select **More info → Run anyway** if you trust the file.

Documentation: [Installation](docs/INSTALACAO.md) · [Usage](docs/USO.md) · [Development](docs/DESENVOLVIMENTO.md)

## Features

| Module | Function |
| --- | --- |
| Dashboard | Live detection, volume, mute, Windows default device, estimated battery (750 mAh / ~18 h on 2.4 GHz) |
| Equalizer | 10 bands + FPS, music, movie, voice, bass, and competitive presets |
| 7.1 Surround | Crossfeed, rear delay, center, LFE, and channel test |
| Microphone | Gain, high-pass, presence, sidetone, mute, and recording test |
| Mixer | Per-process volume (WASAPI sessions) |
| Diagnostics | Endpoints, PnP, VID/PID, and Equalizer APO status |

Shortcuts: `Ctrl+Shift+Z` shows/hides the app, `Ctrl+Shift+M` mutes the mic, and `Ctrl+Shift+↑/↓` adjusts volume.

The dongle returns a stuck GET_CUR volume value (a quirk also documented in the Linux kernel). The suite applies volume using SET.

## Hardware

- 53 mm drivers, 17 Ω, 111 dB, 20 Hz–20 kHz
- Detachable boom microphone, −42 dB, 100 Hz–10 kHz
- Tri-mode: 2.4 GHz + Bluetooth 5.2 + USB-C
- 3.7 V 750 mAh battery, approximately 3 hours to charge at 5 V / 500 mA
- RF 2402–2477 MHz, range approximately 10 m

## Development

```bat
npm install
npm run engine
npm start
npm run dist
```

`npm run dist` creates `dist\\ZeusProSuite-Setup-1.0.0.exe`.
