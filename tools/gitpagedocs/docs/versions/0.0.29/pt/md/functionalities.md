# Funcionalidades

A renderização Markdown aceita tabelas, listas de tarefas, texto tachado e links automáticos de GitHub-flavored Markdown. O HTML renderizado é sanitizado antes da exibição; scripts, esquemas de links inseguros e atributos executáveis são removidos. Tabelas e blocos de código rolam dentro de contêineres estreitos, enquanto texto, links, bordas e superfícies seguem o tema selecionado.

O Markdown usa uma superfície de leitura consistente com o cartão ao redor na documentação, no modo foco, em tela cheia e nas prévias do visualizador de código. Texto, links, texto secundário e código inline derivam cores com contraste mínimo de 4,5:1 nos 254 temas incluídos.

Blocos de código cercados com uma linguagem suportada, como JSON, usam realce de sintaxe com Shiki. As cores dos tokens seguem o tema ativo e permanecem legíveis sobre a superfície do código. Blocos sem linguagem ou com uma linguagem não suportada continuam como texto simples legível; blocos muito grandes também podem permanecer em texto simples para manter a leitura responsiva. Copiar e baixar preservam o Markdown original.

Referência completa de opções da CLI, chaves de configuração e recursos do runtime.

## Diagramas Mermaid

Desde a 0.0.31, blocos cercados identificados com `mermaid` renderizam diagramas nas páginas Markdown, no modo foco e nas prévias Markdown do visualizador de Código fonte. O renderizador só é carregado no navegador quando há um diagrama. Os diagramas acompanham o modo claro ou escuro ativo; copiar ou baixar a página preserva o código Mermaid original.

Adicione `accTitle` e `accDescr` para fornecer título e descrição acessíveis. Este fluxograma mostra um processo simples de documentação:

```mermaid
flowchart TD
    accTitle: Processo de documentação
    accDescr: Escrever uma página Markdown, revisar e publicar a documentação.
    Escrever[Escrever Markdown] --> Revisar[Revisar a página]
    Revisar --> Publicar[Publicar documentação]
```

Diagramas de sequência usam o mesmo tipo de bloco:

```mermaid
sequenceDiagram
    accTitle: Leitura de um diagrama
    accDescr: O leitor abre uma página Markdown e o visualizador mostra o diagrama.
    participant Leitor
    participant Visualizador
    Leitor->>Visualizador: Abrir a página Markdown
    Visualizador-->>Leitor: Mostrar o diagrama
```

O visualizador usa a segurança strict do Mermaid: ações de clique e callbacks dos diagramas são desativados, e declarações no diagrama não podem relaxar a política de segurança nem os limites de renderização. Mantenha cada bloco em até 50.000 caracteres; fluxogramas também têm um limite de 500 arestas. Se a sintaxe for inválida, um limite for excedido ou a renderização falhar, o bloco original continua legível como código. Corrija o conteúdo ou divida um diagrama grande em blocos menores. Markdown existente sem blocos Mermaid mantém sua renderização.

Consulte a [referência de sintaxe do Mermaid](https://mermaid.js.org/intro/syntax-reference.html) para outros tipos de diagrama. Teste o diagrama na página de documentação, no modo foco, nos dois modos de cor e em uma janela estreita.

## Linha de comando

Consulte **Referência da CLI** para comandos, flags, exemplos e compatibilidade. Consulte **Servidor MCP** para integração com editores.

## Tipos de conteúdo

| Tipo | Chave config | Descrição |
|------|--------------|-----------|
| Markdown | `routesMd` | Arquivos .md com `path` por idioma |
| HTML | `routesHtml` | `path` local ou `url` externa |
| Vídeo | `routesVideo` | `video.pathVideo`, `video.videoType` |
| Áudio | `routesAudio` | `audio.pathAudio`, `audio.audioType` |
| PDF | `routesPdf` | `pdf.pathPdf` por idioma; prévia nativa e download |

## Visualizador de código fonte

O config da versão pode renderizar um container **Código fonte** via `routesSourceViewer` e `menusHeaderSourceViewer`. O viewer lê a árvore do repositório no GitHub em tempo de execução e aplica o tema atual da documentação.

Desde a 0.0.27, o painel principal de Código fonte tem altura máxima de 70% da altura dinâmica da janela. Listas extensas de diretórios, prévias do README e conteúdos de arquivos rolam dentro desse painel; a barra lateral mantém sua própria área de rolagem. O código preserva a rolagem horizontal para linhas longas. Esse comportamento vale para rotas source-viewer configuradas e não adiciona uma rota automaticamente.

Desde a 0.0.30, Código fonte reconhece arquivos UTF-16LE e UTF-16BE com marca de ordem de bytes (BOM) e mantém UTF-8 como padrão para arquivos sem essa marca. Isso preserva acentos e caracteres de outros alfabetos na visualização, sem alterar os arquivos do repositório.

A árvore de arquivos permite rolagem horizontal e vertical e mostra os nomes completos de arquivos e pastas. Clicar na linha de uma pasta expande ou recolhe seus itens sem trocar o arquivo aberto nem o endereço atual. A listagem central, os caminhos de navegação e os resultados de pastas filtrados continuam permitindo navegar pelos diretórios.

- Árvore do repositório a partir de `sourceViewerPath`; a branch padrão é `main`
- Navegação por pastas e filtro de arquivos
- Listagem de diretórios no estilo GitHub
- Renderização de código com números de linha
- Alternância preview/código para Markdown, incluindo `README.md`
- Pastas recolhiveis na lateral

O navegador usa cabeçalho do repositório, branch, trilha do caminho e tabela de diretórios no estilo GitHub, com pastas antes dos arquivos e os tamanhos disponíveis. Abra uma pasta ou use a linha da pasta anterior para navegar; ao selecionar um arquivo, seu conteúdo ocupa o painel principal. O README inicial permanece abaixo da listagem da raiz. A lateral tem pastas expansíveis e pode ser recolhida em telas estreitas. O código mantém sua própria rolagem horizontal, enquanto a página se adapta ao celular. O tema claro ou escuro ativo é aplicado ao navegador e ao realce de sintaxe. A listagem reutiliza a árvore do repositório, sem buscar metadados para cada linha.

## Chaves de config (site)

- `name`, `defaultLanguage`
- `docsVersion`, `rendering`, `defaultTheme`, `defaultThemeMode`
- `projectLink`, `layoutsConfigPathOfficial`, `layoutsConfigPath`
- Idiomas: `site.languages` (liga/desliga cada um); textos da UI: `gitpagedocs/langs/<lang>.json`

## Reprodução de midia (um som por vez)

`site.mediaExclusivePlayback` (padrão `true`): dar play num vídeo de rota pausa o rádio e as trilhas de áudio, e dar play no rádio ou numa trilha de áudio pausa o vídeo. Funciona com YouTube e Vimeo (pelas APIs dos players), arquivos nativos (`mp4`, `webm`, …) e qualquer outro embed.

Para mostrar um vídeo sem som enquanto o rádio ou uma trilha de áudio o explica, use `"muted": true` no objeto `video` da rota: o vídeo roda só a imagem e fica fora da regra. `"mediaExclusivePlayback": false` desliga a regra no site inteiro.

## Variáveis de ambiente

- `GITPAGEDOCS_REPOSITORY_SEARCH` – o que é a página inicial: a busca de repositórios (`true`) ou a documentação (`false`)
- `GITHUB_ACTIONS` – modo build GitHub Pages

## Assistente de IA

Os docs trazem um assistente de IA em duas superfícies: um **chat drawer** dentro dos docs (botão de chat de IA na barra lateral, ativado por `site.aiChatEnabled`) e uma página **console `/ai`** dedicada.

- **14 provedores** em um único core compartilhado: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Escolha de modelo** — a partir do catálogo de cada provedor (`gitpagedocs models <provedor>`); um id de modelo salvo que o provedor aposentou é trocado pelo padrão do provedor automaticamente.
- **Criptografia em repouso** — sua chave de API e selada com AES-256-GCM atras de uma **senha local** e nunca fica em texto puro nem em logs.
- **Apagado por padrão** — com `site.aiChatEraseOnLock` (padrão `true`), `site.aiChatAutoLockSeconds` segundos sem uso (padrão 10, `0` desativa) apagam todas as conversas, as chaves, a senha e o provedor escolhido. Uma contagem regressiva permite manter a sessão, o tempo não conta enquanto a IA responde, e a chave fica só na memória da página. Com `false`, o chat apenas bloqueia: a chave criptografada fica na aba até ela fechar, e a senha é pedida de novo.
- **Cadeado** — bloqueia o chat sem apagar nada, seja qual for a configuração: as chaves e as conversas ficam criptografadas até a senha ser digitada, sem prazo. **Redefinir senha**, abaixo do botão da senha, apaga tudo e começa de novo.
- **Várias conversas** — cada uma em uma guia, com o seu rascunho; a resposta de uma continua chegando enquanto outra é lida. O histórico lista as conversas por dia, em páginas e com busca, e reabre ou apaga cada uma. Ele dura a sessão: fica na memória da página ou, com `site.aiChatEraseOnLock: false`, criptografado na aba até ela fechar.
- **Uma IA por conversa** — a configuração do chat escolhe o provedor e o modelo de todas as conversas ou só da atual. A engrenagem de cada guia e de cada item do histórico troca a IA daquela conversa quando você quiser, ou devolve a de todas; a IA que responde recebe a conversa inteira, com o que outra IA disse.
- **O que um site não consegue apagar** — a aba Rede das ferramentas de desenvolvedor, o histórico do navegador e o que o provedor já recebeu. Para a chave nunca chegar ao navegador, use um servidor seu.
- **Provedores resilientes** — erros transitórios do provedor são repetidos (3 tentativas) e uma falha final vira uma mensagem simples terminando em "Tente novamente!".
- **Geração de documentação com IA** — `gitpagedocs ai` lê os caminhos escolhidos (pastas e arquivos do projeto, pastas do GitHub, páginas da web) e escreve um site multilíngue completo (pt/en/es); suas configurações ficam em `.gitpagedocsconfig`, que guarda só as configurações: a chave de API é pedida em um prompt mascarado a cada execução, ou lida da variável de ambiente do provedor onde ninguém pode responder, fica em memória só naquela execução e nunca é salva. `gitpagedocs chat` leva o mesmo assistente ao terminal.

### Seu próprio servidor com JWT

Com `site.aiChatServer`, o chat conversa com o seu servidor em vez do provedor de IA. A chave do provedor fica no servidor, ninguém precisa informar uma chave, e o leitor é reconhecido pelo login do seu site.

```json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
```

| Chave | O que faz |
| --- | --- |
| `url` | Endereço base do servidor; o chat envia para `<url>/chat/completions`. Precisa ser `https`, ou `http` em `localhost` |
| `model` | Nome do modelo enviado ao servidor (padrão `default`); o servidor pode ignorar |
| `loginUrl` | Página onde o leitor entra na conta, exibida quando o servidor responde 401 |
| `tokenEndpoint` | Endereço que responde `{ "token": "<JWT>" }` para o cookie de sessão. O token é lido a cada pergunta, enviado em `Authorization: Bearer` e nunca guardado |
| `tokenStorageKey` | Chave do `sessionStorage` ou do `localStorage` onde o seu login guarda o JWT. Qualquer script da página consegue ler: use só quando não for possível usar cookie |

Só com `url`, o JWT viaja em um cookie que o seu servidor criou como `HttpOnly; Secure; SameSite=Lax`. Nenhum script consegue ler esse cookie, por isso esta é a forma recomendada. O cookie exige o site e o servidor no mesmo domínio, como `docs.example.com` e `ai.example.com`. Se outro endereço criar o cookie, como `login.example.com`, ele precisa também de `Domain=example.com`. Um site em `github.io` precisa de um domínio próprio para isso, ou de `tokenStorageKey`.

O servidor de um repositório visitado é ignorado: só vale a configuração do próprio site publicado. As páginas HTML internas de um repositório visitado rodam isoladas deste site, sem acesso ao armazenamento dele nem à sessão do leitor. As páginas HTML do repositório a partir do qual o site foi gerado são do próprio site e não ficam isoladas, mesmo quando o site lê esse repositório pelo endereço: ele as lê no commit em que foi gerado, não como o repositório está naquele momento. Uma configuração inválida é avisada no chat, que nunca volta a pedir uma chave.

**O que o servidor recebe.** `POST <url>/chat/completions` com `{ "model", "messages", "stream": true }`, no formato chat-completions. A primeira mensagem, com o papel `system`, leva o texto da página aberta.

**O que ele responde.** Um `text/event-stream` com os pedaços da resposta:

```text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
```

`401` e `403` pedem para o leitor entrar na conta. `408`, `425`, `429`, `500`, `502`, `503` e `504` são tentados até 3 vezes. Os outros códigos mostram um erro.

**Exemplo em Node.js**, com a biblioteca `jose`:

```js
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { json } from "node:stream/consumers";
import { pipeline } from "node:stream/promises";
import { jwtVerify } from "jose";

const SITE = "https://docs.example.com";
const MAX_BODY_BYTES = 10_000_000;
const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const tokenRules = { algorithms: ["HS256"], issuer: "https://login.example.com", audience: "docs-ai", requiredClaims: ["sub", "exp"] };

function readToken({ authorization = "", cookie = "" }) {
  return /^Bearer (.+)$/.exec(authorization)?.[1] ?? /(?:^|; )session=([^;]+)/.exec(cookie)?.[1] ?? "";
}

createServer(async (request, response) => {
  const answerWith = (status) => response.writeHead(status).end();
  if (request.headers.origin !== SITE) return answerWith(403);
  response.setHeader("Access-Control-Allow-Origin", SITE);
  response.setHeader("Access-Control-Allow-Credentials", "true");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Vary", "Origin");
  if (request.method === "OPTIONS") return answerWith(204);
  if (request.method !== "POST" || request.url !== "/v1/chat/completions") return answerWith(404);
  if (request.headers["content-type"] !== "application/json") return answerWith(415);
  if (!(Number(request.headers["content-length"]) <= MAX_BODY_BYTES)) return answerWith(413);

  const session = await jwtVerify(readToken(request.headers), secret, tokenRules).catch(() => null);
  if (!session) return answerWith(401);

  const body = await json(request).catch(() => null);
  if (!Array.isArray(body?.messages)) return answerWith(400);

  const reader = new AbortController();
  response.on("close", () => reader.abort());
  const answer = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
```

**Antes de publicar o servidor:**

1. Guarde a chave do provedor em uma variável de ambiente ou em um gerenciador de segredos, nunca no repositório ou no `config.json`.
2. Confira a assinatura com um algoritmo fixo, e o emissor, a audiência e a validade do JWT. Prefira tokens que duram minutos.
3. Aceite só o endereço do seu site em `Origin` e no CORS, nunca `*`, e só `application/json`.
4. Escolha o modelo e o tamanho da resposta no servidor, e limite o tamanho da requisição e as perguntas de cada pessoa.
5. Não devolva os erros do provedor e não registre tokens nem conversas.
6. Defina um limite de gasto no provedor.

## Servidor MCP

`gitpagedocs mcp start` sobe um servidor Model Context Protocol (stdio) expondo **22 tools** (sistema de arquivos, IA, geração/análise de docs) e **7 resources** (`project://structure|docs|config|repository|readme|ai/providers|ai/models`) para editores e agentes de IA.

> Versão: 0.0.29
