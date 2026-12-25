# Usage

## Dashboard

Shows connection status, mode (2.4 GHz / Bluetooth / USB), WASAPI device names, headset and microphone volume, and an **estimated** battery level. The USB audio dongle does **not** report battery level over HID; the percentage is estimated from session time (18 hours on 2.4 GHz, about 22 hours on Bluetooth, 750 mAh cell). Use **Reset session** after fully charging the headset.

**Set as default** makes the H510-PRO the default Windows playback and recording device (console, multimedia, and communications).

This model's USB volume GET_CUR response is broken: Windows may sometimes show a “stuck” value. The suite writes the actual level using SET.

## Equalizer

Ten bands (31 Hz–16 kHz) and presets:

- Flat, FPS / Footsteps, Music, Movie / 7.1, Voice / Chat, Bass Boost, Competitive

Negative preamp values help prevent clipping. **Apply system-wide** requires Equalizer APO to be installed.

## 7.1 Surround

The ear cups contain stereo drivers (2 × 53 mm). The suite's 7.1 feature is virtual spatialization (crossfeed, rear delay, center/footstep emphasis, and LFE). **Channel test** plays tones at the FL–BR positions.

A button on the headset may cycle its onboard 7.1 effect, depending on the hardware revision. This is independent of the Windows DSP.

## Microphone

Detachable boom mic (−42 dB, 100 Hz–10 kHz). Adjust gain, high-pass, presence, and sidetone. Mute using the physical button, the suite button, or `Ctrl+Shift+M`. The **3-second test** records from the default input device.

## Lighting

The `040B:0897` receiver does not expose RGB over a public HID interface. The four colors (cycled on the ear cup) are controlled by the headset. The suite's studio stores the visual mode (cycle / breath / static) for the interface.

## Mixer and diagnostics

The mixer lists WASAPI sessions on the default device. Diagnostics lists endpoints, PnP devices (dongle/H510), and whether Equalizer APO is present.

## Global shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+Shift+Z` | Show / hide the window |
| `Ctrl+Shift+M` | Mute the microphone |
| `Ctrl+Shift+↑` / `↓` | Adjust headset volume |

Closing the window minimizes the app to the **system tray**; exit using the tray icon menu.
