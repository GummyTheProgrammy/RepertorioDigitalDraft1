# Teste do pedal M-Vave Chocolate (MIDI)

Objetivo: descobrir **o que cada botão (A, B, C, D) envia** e confirmar que o navegador enxerga o pedal. Só depois integramos ao app.
Ferramenta: `midi-test.html` (está na raiz do projeto; é uma página avulsa, não mexe no app).

## 1. No PC (faça primeiro)

1. Abra a página por **localhost** ou **HTTPS** (Web MIDI não funciona em qualquer contexto):
   - No VS Code com a extensão Live Server: botão direito em `midi-test.html` → *Open with Live Server*; ou
   - na pasta do projeto: `python -m http.server 8000` e abra `http://localhost:8000/midi-test.html`; ou
   - depois de subir no GitHub Pages: `https://SEU-USUARIO.github.io/SEU-REPO/midi-test.html`.
2. Use **Chrome ou Edge** (Firefox e Safari não servem para isso).
3. Ligue o Chocolate **antes** de abrir a página. Comece pelo **cabo USB**; Bluetooth fica para depois.
4. Feche qualquer programa que possa estar "segurando" o pedal (app da M-Vave, DAW, etc.). No Windows, em geral só um programa lê a porta MIDI por vez.
5. Clique em **Ativar MIDI** e aceite a permissão do navegador.
6. Em *Dispositivos detectados* deve aparecer algo como "Chocolate". Se aparecer "nenhuma entrada MIDI", desconecte/reconecte o pedal e clique em Ativar MIDI de novo.

## 2. O que apertar

Aperte cada botão e olhe a linha grande ("Aperte os botões") e o *Resumo*.

- **Modo guiado (recomendado):** clique em "Gravar A" na tela, aperte o A no pedal, espere ficar verde; repita para B, C e D.
- Depois teste, em qualquer botão: um toque curto, segurar ~1 segundo e três toques rápidos. Se o pedal tiver modos/bancos, anote em qual modo você estava.

## 3. O que me mandar

1. Clique em **Gerar e copiar relatório** e cole o texto inteiro aqui no chat.
2. Responda, em uma linha cada:
   - Modelo exato (Chocolate ou Chocolate Plus) e a conexão usada (USB ou Bluetooth).
   - O pedal estava em algum modo especial? (ex.: configurado pelo app da M-Vave)
   - Se alguma tentativa não apareceu na tela, qual foi.

Com isso eu monto o "modo aprender" e o mapeamento: **A** música anterior, **D** próxima, **B** page up, **C** page down.

## 4. No celular (depois do PC)

- **Android + Chrome:** abra a página pelo link do GitHub Pages (HTTPS). Pedal por cabo USB-C/OTG funciona direto. Por Bluetooth, pareie o pedal primeiro nas configurações do Android e reabra o Chrome.
- **iPhone/iPad:** o navegador não tem Web MIDI, então a página vai mostrar "NÃO suportado". Se for o seu caso, me avise: a integração precisaria de outro caminho.
- O resto é igual: Ativar MIDI → modo guiado → copiar relatório.

## Problemas comuns

- *"NÃO suportado"*: navegador errado (use Chrome/Edge) ou iPhone.
- *"Contexto seguro: não"*: a página foi aberta por `http://` de um IP da rede (ex.: `192.168...`). Use localhost, GitHub Pages (HTTPS) ou um túnel HTTPS.
- *Pedal não aparece*: outro programa está usando a porta, cabo só de carga (sem dados) ou o pedal não está em modo MIDI.
