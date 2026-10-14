# Zeus Pro Suite

Software de controle para o **Redragon Zeus Pro H510-PRO** (preto, sem fio, 7.1).

Detecta o headset pelo endpoint WASAPI `H510-PRO Wireless headset` e pelo dongle USB **040B:0897** (Weltrend / XiiSound). Controla volume, mute, dispositivo padrão, mixer por aplicativo, equalizador de 10 bandas, virtualizador 7.1, microfone, perfis e diagnóstico.

> Não é software oficial da Redragon. O dongle é USB áudio (não HID RGB): as 4 cores e parte do 7.1 onboard ficam nos botões do copo.

## Instalar (Windows)

1. Baixe **ZeusProSuite-Setup-1.0.0.exe** em [Releases](https://github.com/dorrigro/zeus-pro-suite/releases).
2. Execute o instalador (per-user, atalho na área de trabalho e no menu Iniciar).
3. Ligue o headset no dongle 2.4 GHz.
4. Opcional: instale o [Equalizer APO](https://sourceforge.net/projects/equalizerapo/) e escolha o dispositivo `H510-PRO Wireless headset` para o EQ/7.1 valer em todos os programas.

O Windows SmartScreen pode avisar porque o instalador não é assinado com certificado de código. Use **Mais informações → Executar assim mesmo**.

Documentação: [Instalação](docs/INSTALACAO.md) · [Uso](docs/USO.md) · [Desenvolvimento](docs/DESENVOLVIMENTO.md)

## O que o suite faz

| Módulo | Função |
| --- | --- |
| Painel | Detecção ao vivo, volume, mute, padrão do Windows, bateria estimada (750 mAh / ~18 h 2.4 G) |
| Equalizador | 10 bandas + perfis FPS, música, filme, voz, bass, competitivo |
| Surround 7.1 | Crossfeed, atraso traseiro, centro, LFE e teste de canais |
| Microfone | Ganho, high-pass, presença, sidetone, mute, teste de gravação |
| Mixer | Volume por processo (WASAPI sessions) |
| Diagnóstico | Endpoints, PnP, VID/PID, Equalizer APO |

Atalhos: `Ctrl+Shift+Z` abre/esconde, `Ctrl+Shift+M` mute do mic, `Ctrl+Shift+↑/↓` volume.

O dongle devolve GET_CUR de volume “grudado” (quirk também documentado no kernel Linux). O suite aplica o volume via SET.

## Hardware

- Drivers 53 mm, 17 Ω, 111 dB, 20 Hz–20 kHz
- Mic boom destacável, −42 dB, 100 Hz–10 kHz
- Tri-mode: 2.4 GHz + Bluetooth 5.2 + USB-C
- Bateria 3.7 V 750 mAh, carga ~3 h a 5 V / 500 mA
- RF 2402–2477 MHz, alcance ~10 m

## Desenvolvimento

```bat
npm install
npm run engine
npm start
npm run dist
```

`npm run dist` gera `dist\ZeusProSuite-Setup-1.0.0.exe`.
