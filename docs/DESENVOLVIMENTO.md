# Desenvolvimento

## Estrutura

```
src/main/          processo Electron (IPC, bandeja, atalhos, APO)
src/renderer/      interface
src/preload.js
native/AudioEngine.cs   motor WASAPI / Core Audio (vtable COM x64)
native/AudioEngine.exe  binário gerado (`npm run engine`)
build/             ícone do instalador
scripts/           pós-install do Electron
```

O `AudioEngine.exe` enumera endpoints, volume, mute, dispositivo padrão (IPolicyConfig) e picos. Identifica o Zeus Pro por nome `H510-PRO`, XIISOUND ou VID/PID `040B:0897`.

## Comandos

```bat
npm install
npm run engine
npm start
npm run dist
```

`npm run dist` empacota com electron-builder (NSIS x64) em `dist\ZeusProSuite-Setup-1.0.0.exe`. O motor nativo vai para `resources\native\AudioEngine.exe` no app instalado.

## Requisitos para build

- Node.js 18+
- Windows 64 bits
- Compilador `csc.exe` do .NET Framework 4 (`npm run engine`)
- Rede na primeira geração (cache do Electron)

## Observações técnicas

- COM gerenciado do .NET 4 falha neste chipset; o motor chama a vtable diretamente.
- `PROPVARIANT` no x64 tem 24 bytes.
- RGB não é enviado ao dongle: não há protocolo HID documentado no receptor XiiSound.
