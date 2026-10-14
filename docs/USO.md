# Uso

## Painel

Mostra conexão, modo (2.4 GHz / Bluetooth / USB), nomes WASAPI, volume do fone e do microfone, e uma **estimativa** de bateria. O dongle USB áudio **não** reporta carga HID; a porcentagem usa a sessão (18 h em 2.4 GHz, ~22 h em Bluetooth, célula 750 mAh). Use **Zerar sessão** depois de uma carga completa.

**Tornar padrão** define o H510-PRO como dispositivo de reprodução e gravação do Windows (console, multimídia e comunicações).

O volume USB deste modelo tem GET_CUR quebrado: o Windows às vezes mostra um valor “grudado”. O suite grava o nível real com SET.

## Equalizador

Dez bandas (31 Hz–16 kHz) e perfis:

- Plano, FPS / Passos, Música, Filme / 7.1, Voz / Chat, Bass Boost, Competitivo

O pré-amp negativo evita clipping. **Aplicar no sistema** exige Equalizer APO instalado.

## Surround 7.1

Os copos são estéreo (2×53 mm). O 7.1 do suite é espacialização (crossfeed, atraso traseiro, ênfase de centro/passos, LFE). **Teste de canais** toca tons nas posições FL–BR.

No hardware, um botão do copo pode ciclar o efeito 7.1 onboard da revisão; isso é independente do DSP do Windows.

## Microfone

Boom destacável (−42 dB, 100 Hz–10 kHz). Ajuste ganho, high-pass, presença e sidetone. Mute: botão físico, botão no suite ou `Ctrl+Shift+M`. **Teste de 3 segundos** grava pelo dispositivo padrão de captura.

## Iluminação

O receptor `040B:0897` não expõe RGB por HID público. As 4 cores (ciclo no copo) são controladas no headset. O estúdio do suite guarda o modo visual (cycle / breath / static) para a interface.

## Mixer e diagnóstico

O mixer lista sessões WASAPI do dispositivo padrão. Diagnóstico lista endpoints, PnP (dongle/H510) e se o Equalizer APO está presente.

## Atalhos globais

| Atalho | Ação |
| --- | --- |
| `Ctrl+Shift+Z` | Mostrar / esconder a janela |
| `Ctrl+Shift+M` | Mute do microfone |
| `Ctrl+Shift+↑` / `↓` | Volume do fone |

Fechar a janela envia o app para a **bandeja**; saia pelo menu do ícone.
