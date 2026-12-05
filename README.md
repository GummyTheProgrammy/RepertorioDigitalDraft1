# Repertório Digital

App estático (HTML + CSS + JS puro, sem build) para montar setlists de banda.
Roda **100% offline** no navegador, com um "banco de dados" local que **simula
chamadas de API** — para validar o modelo antes de ir pro online.

## Funcionalidades

- **Login / criar conta** (local, por navegador). Demo: **adm / adm**.
- **Bandas** → **Repertórios** → **Editor**
- Editor com **duas abas** (formato 16:9 de celular; no desktop simula a tela do celular):
  - **Repertório**: músicas **arrastáveis na vertical** (Nome + ✎ editar + ✕ remover) e botão **▶ Play**.
  - **Músicas**: banco da banda com **filtros** (afinação, categoria, nacional/internacional); **tocar numa música a adiciona ao repertório**. O botão redondo **+** no canto inferior direito cria uma música nova.
- **Menu lateral (☰)**, que abre/fecha pelo mesmo botão (ou ✕, toque fora, Esc):
  - Importar banco de músicas (CSV) · Baixar modelo (CSV)
  - Importar repertório (CSV) · Baixar repertório (CSV) · **Imprimir**
- **Segurar o dedo / deixar o mouse 1 s** sobre uma música mostra os detalhes (banda, afinação, quem começa, categoria, nacional/internacional, anotação).
- **Anotações:** ✎ numa música abre o modal de edição (dados + anotação + Excluir); um ● marca as que têm nota. A caixa da anotação **começa pequena, cresce conforme você digita e para numa altura máxima proporcional à altura do aparelho** (depois disso rola por dentro).
- **▶ Play:** um slide por música (nome, banda, afinação, quem começa e a anotação em letra grande). **Role para a direita/esquerda** (dedo, trackpad, ‹ ›, teclas ← →) para passar de música; a anotação rola **por dentro da própria caixa** (a tela não rola). O botão **Aa** abre os ajustes: **tamanho da letra** (14–56 px, salvo no aparelho) e **dividir anotação por parágrafos** (cada parágrafo separado por linha em branco vira um slide da mesma música; o contador mostra "8 / 49 · 2/5"). Edite a anotação ali mesmo. Tocar numa música do repertório abre o Play nela. Esc fecha.
- **Arrastar para reordenar:** no celular use a **alça ⠿** à esquerda de cada música; o resto da linha rola a lista normalmente. No mouse, arrasta-se pela linha toda.
- **Repertório em CSV (com os dados das músicas):** o arquivo baixado tem `Ordem, Nome, banda, afinação, quem começa, categoria, nacional/internacional, Anotação`. Ao importar, as músicas que ainda não existem no banco são criadas, as existentes são atualizadas e o repertório atual é **substituído** (com confirmação) na ordem do arquivo (coluna `Ordem`, se houver).
- **Imprimir** (menu): folhas no formato "Jack's House" (A4, 20 músicas por página, tabela em 92% da largura, TUDO EM CAIXA ALTA, Anton/Bebas Neue, sem estourar a linha) — na janela de impressão escolha **Salvar como PDF**. O título é editável no menu.

## Estrutura

```
index.html        telas e modais
css/style.css     visual + folhas de impressão
js/api.js         API FALSA (localStorage) — única camada que conversa com "o banco"
js/app.js         interface; só fala com window.RepertorioAPI
js/csv-schema.js  leitura tolerante do CSV (dicionário de cabeçalhos/typos + normalização)
data/musicas.csv  exemplo (setlist real), carregado pelo botão "Carregar exemplo"
```

## Login demo

Usuário **adm** · senha **adm** (criado automaticamente pela API local; remover ao ir pro online). Qualquer pessoa também pode usar "Criar conta".

## Rodar localmente

Precisa de um servidor HTTP simples (para o botão "Carregar exemplo" ler o CSV):

```
python -m http.server 8000
# abra http://localhost:8000
```

Sem internet: o app depende de PapaParse e das fontes Google (CDN). Para uso 100% sem rede,
baixe `papaparse.min.js` e as fontes Anton/Bebas Neue para o projeto e ajuste as tags
no `index.html` (a impressão usa essas fontes).

## GitHub Pages

1. Crie um repositório e envie todos estes arquivos na raiz.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Acesse `https://SEU_USUARIO.github.io/NOME_DO_REPO/`.

## Formato do CSV

```
Nome,banda,afinação,quem começa,categoria,nacional/internacional,Anotação
```

- Só **Nome** é obrigatório; as colunas podem vir em qualquer ordem e a de anotação é opcional (aceita também `Observações`, `Notas`...).
- **Cabeçalho tolerante:** maiúsculas/minúsculas, acentos, espaços e pontuação são ignorados
  (`AFINAÇÃO`, `afinacao`, `Quem Começa`…). Além disso há um **dicionário de typos/apelidos por coluna**
  em `js/csv-schema.js` (`HEADER_DICTIONARY`) — ex.: `afinacoa`, `quem comessa`, `categoira`, `nac/int`,
  `anotacoes`… — mais uma aproximação automática para erros de 1–2 letras.
  Para ensinar um typo novo, basta acrescentar o texto na lista da coluna.
- Colunas desconhecidas são ignoradas e listadas na mensagem de importação.
- **Valores normalizados:** afinação em MAIÚSCULAS, categoria como "Rock", nacional/internacional como
  "Nacional" ou "Internacional" (assim os filtros não duplicam `ROCK`/`rock`); aspas soltas são removidas.
- **Músicas duplicadas** (mesmo nome + banda, sem diferenciar maiúsculas/acentos) abrem uma tela de **comparação**: para cada uma você vê "No banco" × "No arquivo" (verde = valor do arquivo, vermelho = valor atual) e escolhe **Manter** ou **Sobrepor**; há atalhos "Manter todas" / "Sobrepor todas" e Cancelar (não aplica nada). Idênticas são ignoradas; as novas são criadas. Sobrepor usa os campos preenchidos do arquivo — campo vazio no arquivo **não apaga** o que já existe (inclusive a anotação). Vale para importar banco e importar repertório.

## A "API" local e como trocar por um backend real

`js/api.js` expõe `window.RepertorioAPI`. Toda função devolve uma **Promise** e erra com
`ApiError(code, message)`:

| Grupo | Funções |
|---|---|
| `auth` | `register`, `login`, `logout`, `me` |
| `bands` | `list`, `create`, `get`, `remove` (apaga músicas e repertórios junto) |
| `songs` | `list(bandId)`, `create(bandId, dados)`, `update`, `remove`, `importCsv(bandId, rows)` |
| `repertoires` | `list(bandId)`, `get`, `create(bandId, titulo)`, `rename`, `remove`, `setSongIds(id, ids)` |

Dados ficam no `localStorage` com prefixo `repertorio-digital:v2:`
(tabelas `users`, `bands`, `songs`, `repertoires`, `session`). O prefixo é **v2** para não misturar com versões antigas publicadas no mesmo domínio (localStorage é por domínio).
Para ir pro online (ex.: Supabase), reescreva **somente** o `api.js` mantendo estas funções e formatos.
`app.js` não toca em `localStorage` para dados (só guarda a preferência de visão).

> ⚠ **Segurança:** a senha aqui é só embaralhada (`fakeHash`) e qualquer pessoa com acesso
> ao navegador lê tudo. É um *placeholder* para validar fluxo. Autenticação de verdade
> (hash, sessão, permissões) precisa ser feita no backend.

## Limitações atuais

- Dados presos ao navegador/computador (limpar dados do site apaga tudo).
- Sem PWA/service worker (offline total exige baixar as dependências, ver acima).

## v6

- **Seleção em massa** (aba Músicas → "☑ Selecionar"): marcar várias, "Todas/Nenhuma", **＋ Rep.** (adiciona ao repertório), **✎ Editar** (afinação, quem começa, categoria, nac./int., anotação substituindo ou acrescentando) e **🗑 Excluir**.
- **Anotações** mantêm tabulações, enters e espaços (tela, Play, modal e CSV). A tecla Tab insere tabulação na caixa.
- **Markdown** (`js/markdown.js`, seguro, sem HTML/links): `# títulos`, `**negrito**`, `*itálico*`, `~~riscado~~`, `==destaque==`, `` `código` ``, listas, tarefas `- [ ]`, `> citação`, `---`, blocos ``` . Em Aa (Play): Automático (detecta) / Sempre / Desligado. No modal aparece "Markdown detectado" + prévia.
- **Acentos no CSV**: a importação detecta UTF-8, UTF-16 e Windows-1252 (Excel) e conserta texto já quebrado ("mÃºsica").

## v7

- **Visão para computador**: o app detecta o aparelho (tela ≥ 900 px + mouse) e, no PC, ocupa a janela com Repertório e Músicas lado a lado (sem abas), hover nas linhas, menu lateral mais largo e Play com margens maiores. No celular/tablet continua o layout de antes; reage ao redimensionar a janela.

## v8

- **Pausa** (linha fina) e **Fim do set N** (faixa preta): botões "＋ Pausa" e "＋ Fim do set" no Repertório; arrastam e removem como músicas. Não contam no Play nem no total de músicas. Numeração do "fim do set" é automática.
- **Músicas por folha** no menu lateral (5–40, padrão 20, salvo no navegador). "Fim do set" ocupa uma linha; pausa não conta e some se cair no topo/fim da folha.
- CSV do repertório leva os separadores como linhas `[PAUSA]` e `[FIM DO SET]` e os recria na importação.

## v9

- Menu ☰ → **🧹 Limpar dados e sair**: pede confirmação, apaga todos os dados do app neste navegador (bandas, músicas, repertórios, contas, ajustes, cache) e volta para o login, para recomeçar do zero. Não mexe em dados de outros sites.
- `PROXIMA_VERSAO_B.md`: anotações do que vem a seguir (MIDI do pedal etc.).

## v10

- **Modo show (Play):** título em uma linha só, "01 - Nome", com reticências se não couber (nunca quebra linha). Os controles (anterior, n/total, tamanho da letra, próxima, sair) viraram um **HUD no rodapé, por cima do conteúdo**: no PC aparece ao passar o mouse na faixa de baixo e some sozinho (fade) depois de ~3 s; no celular aparece com um toque na tela (toque de novo esconde), como no YouTube. Não desloca nada. Aberto, o painel de ajustes (Aa) mantém o HUD visível.
- **Celular:** a caixa da anotação ocupa 100% da largura da tela.
- **Descartar edição:** fechar o modal de música (Cancelar, Esc ou clique fora) pergunta "Descartar esta música?" / "Cancelar a edição?" quando há alterações; modal vazio ou sem mudanças fecha direto. Salvar não pergunta. Edição em massa também.
- `midi-test.html` + `TESTE_MIDI.md`: ferramenta e passo a passo para testar o pedal Chocolate (versão B).

## v11

- **QR Code do repertório** (menu ☰ → Repertório atual):
  - **🔳 Exportar por QR Code**: gera o QR do repertório aberto (músicas, ordem, pausas e fim do set; **sem anotações**), com "Copiar link" e "Baixar PNG".
  - **📷 Importar por QR Code (câmera)** e **🖼️ Importar QR Code de uma imagem**.
  - Também dá para ler com a câmera normal do celular: o QR é um link do app (`...#rep=dados`); ao abrir, o app guarda o repertório recebido e oferece importar assim que você abrir um repertório (aparece um aviso nas telas de bandas e repertórios). A importação usa o fluxo normal (confirma substituição, resolve duplicadas).
  - Os dados vão no fragmento do link (depois do `#`), então não passam por servidor. Tamanho: ~40 músicas ≈ 1.200 caracteres; o limite é ~2.850 (se passar, o app avisa e sugere o CSV).
  - Bibliotecas locais em `js/vendor/` (qrcode-generator, MIT; jsQR, Apache-2.0). A câmera exige HTTPS (GitHub Pages) ou localhost.
