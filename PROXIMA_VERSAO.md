# Repertório Digital — anotações da próxima versão

Última versão entregue: **v9** (limpar dados e sair, pausa/fim do set, músicas por folha, visão desktop, markdown, ações em massa).

## 1. Controle por pedal MIDI (M-Vave Chocolate) — NÃO implementar ainda

Mapeamento desejado (tela Play):

| Botão | Ação |
|-------|------|
| A | voltar para a música anterior |
| D | avançar para a próxima música |
| B | page up na letra/anotação (rolar para cima) |
| C | page down na letra/anotação (rolar para baixo) |

Passos combinados:
1. Testar a comunicação do pedal no **PC** (Chrome/Edge, USB primeiro; Bluetooth depois).
2. Testar no **celular** (Android + Chrome funciona; iPhone/iPad não tem Web MIDI no navegador).
3. Só então integrar ao app.

Notas técnicas:
- API: Web MIDI (`navigator.requestMIDIAccess`). Precisa de HTTPS ou localhost (GitHub Pages serve) e pede permissão.
- Ainda **não sabemos** o que cada botão envia (nota, CC ou Program Change). Plano: página avulsa `midi-test.html` que lista dispositivos e loga as mensagens; depois, no app, um modo **"aprender"** (apertar o botão → grava a mensagem → associa à ação), salvo nas configurações.
- Só reagir ao pedal dentro do Play (e talvez no Repertório); ignorar eventos repetidos/de relógio MIDI.
- Page up/down = rolar a caixa da anotação em ~90% da altura visível, com rolagem suave.
- Considerar também atalhos de teclado equivalentes (o Chocolate pode ter modo teclado).

## 2. Já pedido e adiado

- Temas de cores.
- Upload de ícone da banda.
- Mais ajustes cosméticos.

## 3. Ideia de produto (para pensar)

- Lançar grátis, com propaganda não-pulável, sob um pseudônimo ainda não decidido.
- Sem banco de dados: o usuário é dono dos dados, como um memory card com visual de save de PS2.
- Pontos já discutidos: exportar "save" em `.json` e importar de volta, lembrete de backup, risco de política das redes de anúncio, nunca exibir anúncio durante o Play.

## 4. Migração futura

- Trocar `js/api.js` por Supabase (plano grátis, e-mail básico); cobrança só simulada por enquanto.
- Remover o usuário demo `adm/adm` ao ir para o online.
