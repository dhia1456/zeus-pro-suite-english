# Installation

## Installer (.exe)

The NSIS **Zeus Pro Suite Setup** package installs for the current user:

- Typical location: `%LOCALAPPDATA%\\Programs\\Zeus Pro Suite`
- Desktop and Start Menu shortcuts
- Native `AudioEngine.exe` engine (WASAPI / Core Audio)

Steps:

1. Download `ZeusProSuite-Setup-1.0.0.exe` from the repository's Releases page.
2. If SmartScreen blocks it, click **More info** and then **Run anyway**.
3. Follow the setup wizard (the installer may display Portuguese text).
4. Connect the USB dongle and turn on the Zeus Pro (2.4 GHz / “Game mode”).
5. Open **Zeus Pro Suite** and confirm that the dashboard shows **Online**.

Uninstall through Windows Settings → Apps → Zeus Pro Suite, or use the uninstaller in the Start Menu.

## Equalizer APO (optional, recommended)

Without APO, volume, mute, default device, and mixer controls still work. With APO, the 10-band equalizer and 7.1 virtualizer can be applied to **all** applications.

1. Install [Equalizer APO](https://sourceforge.net/projects/equalizerapo/).
2. In the Configurator, select **H510-PRO Wireless headset** (output and, if you want to apply processing to the mic, capture).
3. Restart audio when prompted.
4. In the suite, open **Equalizer** → **Apply system-wide**. The generated file is `C:\\Program Files\\EqualizerAPO\\config\\zeus-pro.txt`.

## Requirements

- 64-bit Windows 10 or 11
- Redragon Zeus Pro H510-PRO headset
- 2.4 GHz USB dongle (VID `040B`, PID `0897`)

Bluetooth and USB-C also appear as Windows endpoints, but the primary use case is the XiiSound dongle.
