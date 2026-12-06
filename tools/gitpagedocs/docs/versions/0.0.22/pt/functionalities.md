# Funcionalidades

A renderização Markdown aceita tabelas, listas de tarefas, texto tachado e links automáticos de GitHub-flavored Markdown. O HTML renderizado é sanitizado antes da exibição; scripts, esquemas de links inseguros e atributos executáveis são removidos. Tabelas e blocos de código rolam dentro de contêineres estreitos, enquanto texto, links, bordas e superfícies seguem o tema selecionado.

O Markdown usa uma superfície de leitura consistente com o cartão ao redor na documentação, no modo foco, em tela cheia e nas prévias do visualizador de código. Texto, links, texto secundário e código inline derivam cores com contraste mínimo de 4,5:1 nos 174 temas incluídos.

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
| Markdown | `routes-md` | Arquivos .md com `path` por idioma |
| HTML | `routes-html` | `path` local ou `url` externa |
| Vídeo | `routes-video` | `video.pathVideo`, `video.videoType` |
| Áudio | `routes-audio` | `audio.pathAudio`, `audio.audioType` |
| PDF | `routes-pdf` | `pdf.pathPdf` por idioma; prévia nativa e download |

## Visualizador de código fonte

O config da versão pode renderizar um container **Código fonte** via `routes-source-viewer` e `menus-header-source-viewer`. O viewer lê a árvore do repositório no GitHub em tempo de execução e aplica o tema atual da documentação.

Desde a 0.0.27, o painel principal de Código fonte tem altura máxima de 70% da altura dinâmica da janela. Listas extensas de diretórios, prévias do README e conteúdos de arquivos rolam dentro desse painel; a barra lateral mantém sua própria área de rolagem. O código preserva a rolagem horizontal para linhas longas. Esse comportamento vale para rotas source-viewer configuradas e não adiciona uma rota automaticamente.

Desde a 0.0.30, Código fonte reconhece arquivos UTF-16LE e UTF-16BE com marca de ordem de bytes (BOM) e mantém UTF-8 como padrão para arquivos sem essa marca. Isso preserva acentos e caracteres de outros alfabetos na visualização, sem alterar os arquivos do repositório.

A árvore de arquivos permite rolagem horizontal e vertical e mostra os nomes completos de arquivos e pastas. Clicar na linha de uma pasta expande ou recolhe seus itens sem trocar o arquivo aberto nem o endereço atual. A listagem central, os caminhos de navegação e os resultados de pastas filtrados continuam permitindo navegar pelos diretórios.

- Árvore do repositório a partir de `source-viewer-path`; a branch padrão é `main`
- Navegação por pastas e filtro de arquivos
- Listagem de diretórios no estilo GitHub
- Renderização de código com números de linha
- Alternância preview/código para Markdown, incluindo `README.md`
- Pastas recolhiveis na lateral

O navegador usa cabeçalho do repositório, branch, trilha do caminho e tabela de diretórios no estilo GitHub, com pastas antes dos arquivos e os tamanhos disponíveis. Abra uma pasta ou use a linha da pasta anterior para navegar; ao selecionar um arquivo, seu conteúdo ocupa o painel principal. O README inicial permanece abaixo da listagem da raiz. A lateral tem pastas expansíveis e pode ser recolhida em telas estreitas. O código mantém sua própria rolagem horizontal, enquanto a página se adapta ao celular. O tema claro ou escuro ativo é aplicado ao navegador e ao realce de sintaxe. A listagem reutiliza a árvore do repositório, sem buscar metadados para cada linha.

## Chaves de config (site)

- `name`, `defaultLanguage`
- `docsVersion`, `rendering`, `ThemeDefault`, `ThemeModeDefault`
- `ProjectLink`, `layoutsConfigPathOficial`, `layoutsConfigPath`
- Idiomas: `site.languages` (liga/desliga cada um); textos da UI: `gitpagedocs/langs/<lang>.json`

## Reprodução de midia (um som por vez)

`site.mediaExclusivePlayback` (padrão `true`): dar play num vídeo de rota pausa o rádio e as trilhas de áudio, e dar play no rádio ou numa trilha de áudio pausa o vídeo. Funciona com YouTube e Vimeo (pelas APIs dos players), arquivos nativos (`mp4`, `webm`, …) e qualquer outro embed.

Para mostrar um vídeo sem som enquanto o rádio ou uma trilha de áudio o explica, use `"muted": true` no objeto `video` da rota: o vídeo roda só a imagem e fica fora da regra. `"mediaExclusivePlayback": false` desliga a regra no site inteiro.

## Variáveis de ambiente

- `GITPAGEDOCS_REPOSITORY_SEARCH` – busca de repositório (local)
- `GITHUB_ACTIONS` – modo build GitHub Pages

## Assistente de IA

Os docs trazem um assistente de IA em duas superfícies: um **chat drawer** dentro dos docs (botão de chat de IA na barra lateral, ativado por `site.AiChatEnabled`) e uma página **console `/ai`** dedicada.

- **14 provedores** em um único core compartilhado: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Escolha de modelo** — a partir do catálogo de cada provedor (`gitpagedocs models <provedor>`); um id de modelo salvo que o provedor aposentou é trocado pelo padrão do provedor automaticamente.
- **Criptografia em repouso** — sua chave de API e selada com AES-256-GCM atras de uma **senha local** e nunca fica em texto puro nem em logs.
- **Bloqueio por inatividade** — o chat drawer se bloqueia sozinho após `site.AiChatAutoLockSeconds` segundos sem uso (padrão 30, `0` desativa): um modal centralizado com contagem regressiva, no seu idioma, permite cancelar ou bloquear agora, e desbloquear pede a senha de novo.
- **Provedores resilientes** — erros transitórios do provedor são repetidos (3 tentativas) e uma falha final vira uma mensagem simples terminando em "Tente novamente!".
- **Geração de documentação com IA** — `gitpagedocs ai` varre os caminhos escolhidos e escreve markdown multilíngue (pt/en/es); reutilizável via `.gitpagedocsconfig`, que guarda só as configurações: a chave de API vem da variável de ambiente do provedor ou de um prompt mascarado, fica em memória só naquela execução e nunca é salva. `gitpagedocs chat` leva o mesmo assistente ao terminal.

## Servidor MCP

`gitpagedocs mcp start` sobe um servidor Model Context Protocol (stdio) expondo **22 tools** (sistema de arquivos, IA, geração/análise de docs) e **7 resources** (`project://structure|docs|config|repository|readme|ai/providers|ai/models`) para editores e agentes de IA.

> Versão: 0.0.22
