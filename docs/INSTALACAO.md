# Instalação

## Instalador (.exe)

O pacote NSIS **Zeus Pro Suite Setup** instala para o usuário atual:

- Pasta típica: `%LOCALAPPDATA%\Programs\Zeus Pro Suite`
- Atalho na área de trabalho e no menu Iniciar
- Motor nativo `AudioEngine.exe` (WASAPI / Core Audio)

Passos:

1. Baixe `ZeusProSuite-Setup-1.0.0.exe` na página de Releases do repositório.
2. Se o SmartScreen bloquear, clique em **Mais informações** e **Executar assim mesmo**.
3. Siga o assistente (idioma português).
4. Conecte o dongle USB e ligue o Zeus Pro (modo 2.4 GHz / “Game mode”).
5. Abra **Zeus Pro Suite** e confirme o painel em **Online**.

Desinstalar: Configurações do Windows → Aplicativos → Zeus Pro Suite, ou o desinstalador no menu Iniciar.

## Equalizer APO (opcional, recomendado)

Sem o APO, volume, mute, dispositivo padrão e mixer já funcionam. Com o APO, o equalizador de 10 bandas e o virtualizador 7.1 entram em **todas** as aplicações.

1. Instale o [Equalizer APO](https://sourceforge.net/projects/equalizerapo/).
2. No configurator, marque **H510-PRO Wireless headset** (saída e, se quiser o chain no mic, a captura).
3. Reinicie o áudio quando pedido.
4. No suite, abra **Equalizador** → **Aplicar no sistema**. O arquivo gerado é `C:\Program Files\EqualizerAPO\config\zeus-pro.txt`.

## Requisitos

- Windows 10 ou 11 64 bits
- Headset Redragon Zeus Pro H510-PRO
- Dongle 2.4 GHz na USB (VID `040B`, PID `0897`)

Bluetooth e USB-C também aparecem como endpoints Windows, mas o caso principal é o dongle XiiSound.
