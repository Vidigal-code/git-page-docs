import { practicalPt } from "./practical-pt.mjs";
import { operationsPt } from "./operations-pt.mjs";
import { overviewsPt } from "./overviews-pt.mjs";
import { CONTENT_BLOCKS_DOCS } from "./content-blocks.mjs";
import { MERMAID_DOCS } from "./mermaid-docs.mjs";
import { CODE_DOCS } from "./code-docs.mjs";
import { DOWNLOADS_DOCS } from "./downloads-docs.mjs";
import { LINKS_DOCS } from "./links-docs.mjs";
import { HOME_DOCS } from "./home-docs.mjs";
import { PARENT_MENU_JSON } from "./configuration-examples.mjs";
import { THEME_BACKGROUND_DOCS } from "./theme-backgrounds.mjs";
import { THEME_LOOK_DOCS } from "./theme-look.mjs";
import { PAGINATION_DOCS, PAGINATION_FIRST_DOCS } from "./container-pagination.mjs";
import { CONTAINER_BACK_TO_TOP_DOCS } from "./container-back-to-top.mjs";
import { CONTAINER_OPTIONS_DOCS } from "./container-options.mjs";
import { DOCUMENT_LINKS_DOCS } from "./document-links.mjs";
import { DOCUMENTATION_STUDIO_DOCS } from "./documentation-studio.mjs";
import { MARKDOWN_MARKER_DOCS } from "./markdown-markers.mjs";
import { MARKDOWN_GUIDE_DOCS, RESPONSIVE_LAYOUT_DOCS } from "./markdown-guide.mjs";
import { JSON_CONTEXT_DOCS } from "./json-context.mjs";
import { MODERN_STYLE_DOCS } from "./modern-style.mjs";

export const docsPt = {
    containerPagination: PAGINATION_DOCS.pt,
    paginationFirst: PAGINATION_FIRST_DOCS.pt,
    markdownMarkers: MARKDOWN_MARKER_DOCS.pt,
    routeGuide: MARKDOWN_GUIDE_DOCS.pt,
    responsiveLayout: RESPONSIVE_LAYOUT_DOCS.pt,
    ...practicalPt,
    ...operationsPt,
    ...overviewsPt,
    contentBlocks: CONTENT_BLOCKS_DOCS.pt,
    containerOptions: CONTAINER_OPTIONS_DOCS.pt,
    documentationStudio: DOCUMENTATION_STUDIO_DOCS.pt,
    mermaid: MERMAID_DOCS.pt,
    code: CODE_DOCS.pt,
    downloads: DOWNLOADS_DOCS.pt,
    home: HOME_DOCS.pt,
    links: LINKS_DOCS.pt,
    pdf: `# Documentos PDF

PDF é um tipo de conteúdo próprio, junto com Markdown, HTML, código-fonte, vídeo e áudio. A prévia usa o visualizador nativo de PDF do navegador; em telas estreitas ou de toque, o próprio site desenha as páginas, na largura do container. As ações de baixar e abrir em nova aba são configuráveis de forma independente.

## Guia do projeto em inglês

O scaffold inclui o [Guia do projeto GitPageDocs (PDF, inglês)](https://github.com/Vidigal-code/git-page-docs/blob/main/cli/content/assets/gitpagedocs-project-guide.pdf). Ele explica o projeto, pacotes, configuração, ícones, modo foco, narração, CLI, MCP e publicação. O PDF está em inglês; esta referência possui versões em português, inglês e espanhol.

A CLI copia os bytes do anexo para \`gitpagedocs/docs/versions/<versão>/en/pdfs/gitpagedocs-project-guide.pdf\`. Os três caminhos de idioma do exemplo apontam para esse arquivo em inglês. Para oferecer traduções, adicione os PDFs traduzidos e altere o caminho de cada idioma.

## Padrões do site

Adicione este bloco dentro de \`site\` em \`gitpagedocs/config.json\`:

\`\`\`json
{
  "pdf": {
    "enabled": true,
    "previewEnabled": true,
    "downloadEnabled": true,
    "openInNewTabEnabled": true
  }
}
\`\`\`

\`enabled\` é a chave geral do conteúdo PDF. Os demais campos controlam a prévia, o botão de download e o botão de nova aba. Todo campo omitido assume \`true\`, inclusive em configurações antigas.

A precedência das ações é \`rota.pdf.<flag>\` > \`site.pdf.<flag>\` > \`true\`. Um \`true\` explícito na rota habilita aquela ação mesmo quando o padrão do site é \`false\`; \`site.pdf.enabled: false\` continua desabilitando todos os PDFs. Sem caminho para o idioma selecionado, o PDF fica indisponível; não há fallback automático de idioma.

As ações PDF usam ícones por padrão. Configure \`site.icons.pdfDownload\` (\`LuDownload\`) e \`site.icons.pdfOpenInNewTab\` (\`LuExternalLink\`) individualmente com \`reactIcon\`, \`tag\`, \`size\`, \`colorDark\` e \`colorLight\`. Por exemplo, \`"pdfDownload": { "reactIcon": false }\` exibe texto no download enquanto a nova aba continua com ícone. A aparência não altera as opções de habilitação acima.

## Exemplo de rota e menu

Em \`gitpagedocs/docs/versions/0.0.60/config.json\`, mantenha as listas de rotas e menus no nível principal:

\`\`\`json
{
  "routesPdf": [{
    "id": 23,
    "title": { "en": "Project guide (English)", "pt": "Guia do projeto (inglês)", "es": "Guía del proyecto (inglés)" },
    "pdf": {
      "pathPdf": {
        "en": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf",
        "pt": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf",
        "es": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf"
      },
      "previewEnabled": true,
      "downloadEnabled": true,
      "openInNewTabEnabled": true
    }
  }],
  "menusHeaderPdf": [{
    "id": 23,
    "en": { "title": "Project guide (English)", "pathClick": "page:23" },
    "pt": { "title": "Guia do projeto (inglês)", "pathClick": "page:23" },
    "es": { "title": "Guía del proyecto (inglés)", "pathClick": "page:23" }
  }]
}
\`\`\`

O mapa \`pdf.pathPdf\` seleciona o arquivo do idioma atual. Use \`page:<id>\` nos destinos dos menus PDF. A mesma estrutura recursiva de \`submenus\` dos outros menus está disponível. O scaffold reserva o ID 23 para o exemplo PDF e o ID 24 para esta referência Markdown; use IDs únicos para páginas adicionais.

As flags opcionais da rota ficam dentro de \`pdf\`. Apresentação compartilhada, \`container\`, \`routeGuide\` e autorização continuam no nível da rota. \`routeDefaults\` também atende rotas PDF. Adicione \`"pdf": 5\` em \`hierarchyPage\` e \`hierarchyMenu\` para posicionar PDFs depois do áudio; ajuste os valores conforme a ordem desejada.

## Arquivos e publicação

PDFs e arquivos nativos de áudio/vídeo suportados dentro de \`gitpagedocs/\` são copiados para os assets públicos do visualizador ao iniciar ou compilar o Next.js. A URL respeita o subdiretório de publicação no GitHub Pages. Versione esses arquivos no Git e publique-os junto com a documentação gerada. Arquivos fora de \`gitpagedocs/\` devem estar em \`frontend/public/\` do visualizador ou acessíveis por uma URL HTTP(S).

Use a URL do PDF binário, não uma página HTML de prévia do repositório. Em repositórios remotos, o caminho configurado é resolvido nesse repositório. Prévia, download e abertura em nova aba buscam os bytes do arquivo, portanto um servidor externo precisa permitir CORS nas três ações. O visualizador valida a assinatura PDF e cria uma URL Blob temporária com tipo \`application/pdf\`. A prévia e a nova aba usam o visualizador nativo de PDF do navegador; a política de incorporação e os cabeçalhos de tipo/disposição do servidor de origem não controlam essa exibição Blob.

O botão de nova aba abre o Blob PDF validado em vez de navegar para a URL raw do repositório. Isso também funciona com a prévia desabilitada: o carregamento começa quando o leitor baixa ou abre o documento. Os bytes já carregados são reutilizados para o PDF atual. Falhas de rede/CORS, PDFs inválidos e bloqueio da nova aba geram um erro visível; não há fallback automático para a URL raw. O suporte nativo a PDF e as preferências de download do navegador ainda determinam como a nova aba exibe o arquivo.

## Leitura e diagnóstico

- Os controles nativos de PDF, teclado, zoom e navegação entre páginas dependem do navegador. Alguns navegadores móveis abrem ou baixam o arquivo em vez de incorporá-lo.
- A prévia não converte PDF em Markdown. Modo foco, navegação por seção, cópia de Markdown e narração atuam em documentos Markdown, não no PDF incorporado.
- Desabilitar a prévia pode manter download e nova aba disponíveis. Desabilitar todas as ações deixa o PDF sem controle interativo.
- Ocultar um botão não controla acesso. PDFs hospedados publicamente continuam acessíveis pela URL. Documentos confidenciais precisam de hospedagem protegida.
- Se a prévia estiver vazia, confira se o caminho retorna um PDF e permite acesso por CORS; depois tente a nova aba. Permita pop-ups para o site se o navegador bloquear essa ação. Falhas de download e abertura são informadas na página.
`,
    index: `# Git Page Docs

Git Page Docs é um runtime de documentação multi-idioma para repositórios que possuem a pasta \`gitpagedocs/\`.

## O que este projeto entrega

- Renderização markdown em varios idiomas (\`en\`, \`pt\`, \`es\`)
- Roteamento por versão (\`/v/:versao\`)
- Sistema de temas por templates JSON
- Execução local e em GitHub Pages
- Busca de repositório + renderização remota opcional

## Contrato de pastas

O runtime espera esta estrutura:

- \`gitpagedocs/config.json\`
- \`gitpagedocs/docs/<lang>/*.md\`
- \`gitpagedocs/docs/versions/<versao>/config.json\`
- \`gitpagedocs/docs/versions/<versao>/<lang>/md/*.md\`
- \`gitpagelayouts/config.json\`
- \`gitpagelayouts/templates/*.json\`

## Navegação rápida

- Abra **Primeiros passos** para setup local.
- Abra **Configuração** para detalhes completos do \`config.json\`.
- Abra **Publicação** para comportamento local/produção/GitHub Pages.
- Abra **Arquitetura** para mapa de código e fluxo de dados.
- Abra **Temas e layouts** para autoria de templates.
- Abra **Rotas autorizadas** para configurar chave, papeis e autenticação externa.
- Abra **FAQ** para troubleshooting.

## Referências detalhadas

- **Referência da CLI**: instalação, todos os comandos e flags de compatibilidade.
- **Servidor MCP**: cliente, 22 tools, 7 resources e configuração de provedores.
- **Navegação e submenus**: árvores recursivas, URLs e sobrescritas dos breadcrumbs.
- **Blocos de conteúdo ordenados**: repita e ordene Markdown, HTML, vídeo, áudio e PDF na mesma página; posicione títulos e descrições configurados independentemente.
- **Modo foco**: copiar/baixar Markdown e navegar por seção/documento.
- **Acessibilidade e narração**: vozes do navegador, controles e interação com mídias.
- **Documentos PDF**: prévia nativa, download/nova aba e o guia incluído em inglês.
- **Receitas de configuração**: um site multilíngue completo e um menu com seções dentro de seções.
- **Migração e compatibilidade**: atualizar configurações desde a versão 0.0.1 preservando seu conteúdo.
- **Solução de problemas**: UTF-8, caminhos locais e do Pages, carregamento de PDF, vozes e inicialização do MCP.
- **Contribuição e validação**: arquivos fonte, geração, contratos públicos e verificações de publicação.
- **Containers HTML**: páginas locais e externas, configuração de rotas/menus e o exemplo interativo DOOM.

O menu gerado mantém Primeiros passos e Visão geral do projeto no início. Guias contém Configure seu site, Leia e explore e Automatize e integre; cada categoria contém suas páginas relacionadas. Operação e desenvolvimento agrupa publicação, manutenção e contribuição. Git e GitHub contém os exemplos de repositório. As categorias podem conter outras categorias sem um limite fixo de níveis.
`,
    gettingStarted: `# Primeiros passos

O Git Page Docs separa os arquivos de documentação do visualizador. Instale a CLI para criar os arquivos; use o visualizador oficial, GitHub Pages ou um checkout do runtime para exibi-los.

## Requisitos e instalação

Use Node.js 22.12 ou superior para a CLI e para desenvolver ou compilar o runtime a partir do repositório; o servidor MCP e as ferramentas compartilhadas, usados isoladamente, funcionam com Node.js 20 ou superior. Git é necessário para publicar; GitHub CLI é necessário quando a CLI configura o Pages automaticamente.

\`\`\`bash
npm install --save-dev @gitpagedocs/cli
npx gitpagedocs --no-interactive --owner SEU_USUARIO --repo SEU_REPOSITORIO
\`\`\`

Para executar sem instalação local, use \`npx --yes @gitpagedocs/cli --no-interactive --owner SEU_USUARIO --repo SEU_REPOSITORIO\`. Para instalar globalmente, use \`npm install -g @gitpagedocs/cli\` e depois \`gitpagedocs\`. Execute na raiz do repositório.

## Contrato gerado

- \`gitpagedocs/config.json\`: opções do site e referências das versões.
- \`gitpagedocs/langs/{en,pt,es}.json\`: textos da interface.
- \`gitpagedocs/docs/versions/<version>/config.json\`: rotas e menus.
- \`gitpagedocs/docs/versions/<version>/{en,pt,es}/<kind>/\`: o que cada idioma mostra, separado por tipo: \`md/\` (páginas Markdown), \`html/\` (páginas HTML), \`mmd/\` (diagramas e sua configuração), \`code/\` (programas e sua configuração), \`pdfs/\` (arquivos PDF) e \`audio/\` (arquivos de áudio). Os nomes dos arquivos permanecem em inglês nos três idiomas. O visualizador lê o caminho escrito em cada rota, então uma versão guardada em uma só pasta por idioma continua abrindo.
- \`gitpagedocs/icon.svg\`: ícone do site.
- \`--layoutconfig\` também grava \`gitpagelayouts/\`; \`--layouts-dir\` altera essa pasta.

O gerador escreve configuração e conteúdo; ele não instala uma aplicação Next.js no seu repositório. Executá-lo novamente regrava os arquivos do scaffold: revise o diff do Git antes de manter mudanças em documentação editada manualmente.

## Ler e publicar

Faça commit e push da pasta gerada e abra \`https://vidigal-code.github.io/git-page-docs/SEU_USUARIO/SEU_REPOSITORIO/\` para um repositório público. Para publicar seu próprio site, autentique com \`gh auth login\` e execute \`npx gitpagedocs pages deploy --owner SEU_USUARIO --repo SEU_REPOSITORIO\`. Isso gera arquivos, faz commit e push; acompanhe a execução do GitHub Actions. Consulte Publicação para subcaminhos e o contrato do workflow.

## Desenvolver o visualizador localmente

Os comandos abaixo pertencem a um checkout do Git Page Docs, não a um repositório que contém apenas arquivos gerados:

\`\`\`bash
git clone https://github.com/Vidigal-code/git-page-docs.git
cd git-page-docs
corepack enable
pnpm install --frozen-lockfile
pnpm dev
\`\`\`

O repositório fixa o pnpm em \`packageManager\`. \`pnpm dev\` ativa a busca de repositórios; \`pnpm dev:e2e\` usa a documentação local. Para produção local, execute \`pnpm start\`: o script compila o site e o serve em \`http://localhost:3000/git-page-docs/\`. Configure \`PORT=3100\` no ambiente do processo quando a porta 3000 estiver ocupada.

## Próximos passos

Use o Estúdio da documentação para editar uma documentação no navegador; Configuração para idiomas, ícones, navegação, foco e narração; Funcionalidades para CLI e MCP; Temas e layouts para tokens visuais; Perguntas frequentes para diagnóstico.
`,
    projectOverview: `# Visão geral do projeto

Git Page Docs é um monorepo pnpm + turborepo que transforma a pasta \`gitpagedocs/\` de um repositório em um site de documentação multilinguagem e versionado — com assistente de IA integrado e um servidor MCP (Model Context Protocol).

## Pacotes do monorepo

- **frontend/** — visualizador Next.js 15 (App Router, React 19), exportado estaticamente para o GitHub Pages.
- **cli/** — o pacote npm publicado \`@gitpagedocs/cli\` (\`npm install -g @gitpagedocs/cli\`): gera a estrutura de docs, documenta com IA, configura o Pages e roda o servidor MCP.
- **tools/** — \`@gitpagedocs/tools\`, o núcleo de lógica compartilhado: sistema de IA com 14 provedores, segredos só de sessão e o cofre criptografado de sessão do navegador, loader de config, caches e logger.
- **mcp/** — \`@gitpagedocs/mcp\`, servidor Model Context Protocol (22 ferramentas + 7 recursos).
- **gitpagedocs/** — o contrato do usuário: \`config.json\`, docs versionados e layouts.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript; exportação estática para GitHub Pages
- gray-matter + marked + hast-util-sanitize para Markdown; react-icons
- pnpm workspaces + turborepo; Vitest + Playwright; ESLint

## Destaques

- Multilinguagem (\`en\`, \`pt\`, \`es\`) e rotas por versão (\`/v/:version\`)
- Sistema de IA com 14 provedores (OpenAI, Anthropic, Gemini, Ollama, Mistral, DeepSeek, Cohere, Groq, xAI e mais) com streaming
- Chaves de IA mantidas **só durante a sessão**, criptografadas (AES-256-GCM) — nunca salvas no computador, nunca em texto puro
- **Drawer de chat de IA** nos docs + um **console \`/ai\`** dedicado
- Sistema de 254 temas (variantes escuras e claras); execução local e no GitHub Pages
`,
    functionalities: `# Funcionalidades

A renderização Markdown aceita tabelas, listas de tarefas, texto tachado e links automáticos de GitHub-flavored Markdown. O HTML renderizado é sanitizado antes da exibição; scripts, esquemas de links inseguros e atributos executáveis são removidos. Tabelas e blocos de código rolam dentro de contêineres estreitos, enquanto texto, links, bordas e superfícies seguem o tema selecionado.

O Markdown usa uma superfície de leitura consistente com o cartão ao redor na documentação, no modo foco, em tela cheia e nas prévias do visualizador de código. Texto, links, texto secundário e código inline derivam cores com contraste mínimo de 4,5:1 nos 254 temas incluídos.

Blocos de código cercados com uma linguagem suportada, como JSON, usam realce de sintaxe com Shiki. As cores dos tokens seguem o tema ativo e permanecem legíveis sobre a superfície do código. Blocos sem linguagem ou com uma linguagem não suportada continuam como texto simples legível; blocos muito grandes também podem permanecer em texto simples para manter a leitura responsiva. Copiar e baixar preservam o Markdown original.

Referência completa de opções da CLI, chaves de configuração e recursos do runtime.

## Diagramas Mermaid

Desde a 0.0.31, blocos cercados identificados com \`mermaid\` renderizam diagramas nas páginas Markdown, no modo foco e nas prévias Markdown do visualizador de Código fonte. O renderizador só é carregado no navegador quando há um diagrama. Os diagramas acompanham o modo claro ou escuro ativo; copiar ou baixar a página preserva o código Mermaid original.

Adicione \`accTitle\` e \`accDescr\` para fornecer título e descrição acessíveis. Este fluxograma mostra um processo simples de documentação:

\`\`\`mermaid
flowchart TD
    accTitle: Processo de documentação
    accDescr: Escrever uma página Markdown, revisar e publicar a documentação.
    Escrever[Escrever Markdown] --> Revisar[Revisar a página]
    Revisar --> Publicar[Publicar documentação]
\`\`\`

Diagramas de sequência usam o mesmo tipo de bloco:

\`\`\`mermaid
sequenceDiagram
    accTitle: Leitura de um diagrama
    accDescr: O leitor abre uma página Markdown e o visualizador mostra o diagrama.
    participant Leitor
    participant Visualizador
    Leitor->>Visualizador: Abrir a página Markdown
    Visualizador-->>Leitor: Mostrar o diagrama
\`\`\`

O visualizador usa a segurança strict do Mermaid: ações de clique e callbacks dos diagramas são desativados, e declarações no diagrama não podem relaxar a política de segurança nem os limites de renderização. Mantenha cada bloco em até 50.000 caracteres; fluxogramas também têm um limite de 500 arestas. Se a sintaxe for inválida, um limite for excedido ou a renderização falhar, o bloco original continua legível como código. Corrija o conteúdo ou divida um diagrama grande em blocos menores. Markdown existente sem blocos Mermaid mantém sua renderização.

Consulte a [referência de sintaxe do Mermaid](https://mermaid.js.org/intro/syntax-reference.html) para outros tipos de diagrama. Teste o diagrama na página de documentação, no modo foco, nos dois modos de cor e em uma janela estreita.

## Linha de comando

Consulte **Referência da CLI** para comandos, flags, exemplos e compatibilidade. Consulte **Servidor MCP** para integração com editores.

## Tipos de conteúdo

| Tipo | Chave config | Descrição |
|------|--------------|-----------|
| Markdown | \`routesMd\` | Arquivos .md com \`path\` por idioma |
| HTML | \`routesHtml\` | \`path\` local ou \`url\` externa |
| Vídeo | \`routesVideo\` | \`video.pathVideo\`, \`video.videoType\` |
| Áudio | \`routesAudio\` | \`audio.pathAudio\`, \`audio.audioType\` |
| PDF | \`routesPdf\` | \`pdf.pathPdf\` por idioma; prévia nativa e download |

## Visualizador de código fonte

O config da versão pode renderizar um container **Código fonte** via \`routesSourceViewer\` e \`menusHeaderSourceViewer\`. O viewer lê a árvore do repositório no GitHub em tempo de execução e aplica o tema atual da documentação.

Desde a 0.0.27, o painel principal de Código fonte tem altura máxima de 70% da altura dinâmica da janela. Listas extensas de diretórios, prévias do README e conteúdos de arquivos rolam dentro desse painel; a barra lateral mantém sua própria área de rolagem. O código preserva a rolagem horizontal para linhas longas. Esse comportamento vale para rotas source-viewer configuradas e não adiciona uma rota automaticamente.

Desde a 0.0.30, Código fonte reconhece arquivos UTF-16LE e UTF-16BE com marca de ordem de bytes (BOM) e mantém UTF-8 como padrão para arquivos sem essa marca. Isso preserva acentos e caracteres de outros alfabetos na visualização, sem alterar os arquivos do repositório.

A árvore de arquivos permite rolagem horizontal e vertical e mostra os nomes completos de arquivos e pastas. Clicar na linha de uma pasta expande ou recolhe seus itens sem trocar o arquivo aberto nem o endereço atual. A listagem central, os caminhos de navegação e os resultados de pastas filtrados continuam permitindo navegar pelos diretórios.

- Árvore do repositório a partir de \`sourceViewerPath\`; a branch padrão é \`main\`
- Navegação por pastas e filtro de arquivos
- Listagem de diretórios no estilo GitHub
- Renderização de código com números de linha
- Alternância preview/código para Markdown, incluindo \`README.md\`
- Pastas recolhiveis na lateral

O navegador usa cabeçalho do repositório, branch, trilha do caminho e tabela de diretórios no estilo GitHub, com pastas antes dos arquivos e os tamanhos disponíveis. Abra uma pasta ou use a linha da pasta anterior para navegar; ao selecionar um arquivo, seu conteúdo ocupa o painel principal. O README inicial permanece abaixo da listagem da raiz. A lateral tem pastas expansíveis e pode ser recolhida em telas estreitas. O código mantém sua própria rolagem horizontal, enquanto a página se adapta ao celular. O tema claro ou escuro ativo é aplicado ao navegador e ao realce de sintaxe. A listagem reutiliza a árvore do repositório, sem buscar metadados para cada linha.

## Chaves de config (site)

- \`name\`, \`defaultLanguage\`
- \`docsVersion\`, \`rendering\`, \`defaultTheme\`, \`defaultThemeMode\`
- \`projectLink\`, \`layoutsConfigPathOfficial\`, \`layoutsConfigPath\`
- Idiomas: \`site.languages\` (liga/desliga cada um); textos da UI: \`gitpagedocs/langs/<lang>.json\`

## Reprodução de midia (um som por vez)

\`site.mediaExclusivePlayback\` (padrão \`true\`): dar play num vídeo de rota pausa o rádio e as trilhas de áudio, e dar play no rádio ou numa trilha de áudio pausa o vídeo. Funciona com YouTube e Vimeo (pelas APIs dos players), arquivos nativos (\`mp4\`, \`webm\`, …) e qualquer outro embed.

Para mostrar um vídeo sem som enquanto o rádio ou uma trilha de áudio o explica, use \`"muted": true\` no objeto \`video\` da rota: o vídeo roda só a imagem e fica fora da regra. \`"mediaExclusivePlayback": false\` desliga a regra no site inteiro.

## Variáveis de ambiente

- \`GITPAGEDOCS_REPOSITORY_SEARCH\` – o que é a página inicial: a busca de repositórios (\`true\`) ou a documentação (\`false\`)
- \`GITHUB_ACTIONS\` – modo build GitHub Pages

## Assistente de IA

Os docs trazem um assistente de IA em duas superfícies: um **chat drawer** dentro dos docs (botão de chat de IA na barra lateral, ativado por \`site.aiChatEnabled\`) e uma página **console \`/ai\`** dedicada.

- **14 provedores** em um único core compartilhado: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Escolha de modelo** — a partir do catálogo de cada provedor (\`gitpagedocs models <provedor>\`); um id de modelo salvo que o provedor aposentou é trocado pelo padrão do provedor automaticamente.
- **Criptografia em repouso** — sua chave de API e selada com AES-256-GCM atras de uma **senha local** e nunca fica em texto puro nem em logs.
- **Apagado por padrão** — com \`site.aiChatEraseOnLock\` (padrão \`true\`), \`site.aiChatAutoLockSeconds\` segundos sem uso (padrão 10, \`0\` desativa) apagam todas as conversas, as chaves, a senha e o provedor escolhido. Uma contagem regressiva permite manter a sessão, o tempo não conta enquanto a IA responde, e a chave fica só na memória da página. Com \`false\`, o chat apenas bloqueia: a chave criptografada fica na aba até ela fechar, e a senha é pedida de novo.
- **Cadeado** — bloqueia o chat sem apagar nada, seja qual for a configuração: as chaves e as conversas ficam criptografadas até a senha ser digitada, sem prazo. **Redefinir senha**, abaixo do botão da senha, apaga tudo e começa de novo.
- **Várias conversas** — cada uma em uma guia, com o seu rascunho; a resposta de uma continua chegando enquanto outra é lida. O histórico lista as conversas por dia, em páginas e com busca, e reabre ou apaga cada uma. Ele dura a sessão: fica na memória da página ou, com \`site.aiChatEraseOnLock: false\`, criptografado na aba até ela fechar.
- **Uma IA por conversa** — a configuração do chat escolhe o provedor e o modelo de todas as conversas ou só da atual. A engrenagem de cada guia e de cada item do histórico troca a IA daquela conversa quando você quiser, ou devolve a de todas; a IA que responde recebe a conversa inteira, com o que outra IA disse.
- **O que um site não consegue apagar** — a aba Rede das ferramentas de desenvolvedor, o histórico do navegador e o que o provedor já recebeu. Para a chave nunca chegar ao navegador, use um servidor seu.
- **Provedores resilientes** — erros transitórios do provedor são repetidos (3 tentativas) e uma falha final vira uma mensagem simples terminando em "Tente novamente!".
- **Geração de documentação com IA** — \`gitpagedocs ai\` lê os caminhos escolhidos (pastas e arquivos do projeto, pastas do GitHub, páginas da web) e escreve um site multilíngue completo (pt/en/es); suas configurações ficam em \`.gitpagedocsconfig\`, que guarda só as configurações: a chave de API é pedida em um prompt mascarado a cada execução, ou lida da variável de ambiente do provedor onde ninguém pode responder, fica em memória só naquela execução e nunca é salva. \`gitpagedocs chat\` leva o mesmo assistente ao terminal.

### Seu próprio servidor com JWT

Com \`site.aiChatServer\`, o chat conversa com o seu servidor em vez do provedor de IA. A chave do provedor fica no servidor, ninguém precisa informar uma chave, e o leitor é reconhecido pelo login do seu site.

\`\`\`json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
\`\`\`

| Chave | O que faz |
| --- | --- |
| \`url\` | Endereço base do servidor; o chat envia para \`<url>/chat/completions\`. Precisa ser \`https\`, ou \`http\` em \`localhost\` |
| \`model\` | Nome do modelo enviado ao servidor (padrão \`default\`); o servidor pode ignorar |
| \`loginUrl\` | Página onde o leitor entra na conta, exibida quando o servidor responde 401 |
| \`tokenEndpoint\` | Endereço que responde \`{ "token": "<JWT>" }\` para o cookie de sessão. O token é lido a cada pergunta, enviado em \`Authorization: Bearer\` e nunca guardado |
| \`tokenStorageKey\` | Chave do \`sessionStorage\` ou do \`localStorage\` onde o seu login guarda o JWT. Qualquer script da página consegue ler: use só quando não for possível usar cookie |

Só com \`url\`, o JWT viaja em um cookie que o seu servidor criou como \`HttpOnly; Secure; SameSite=Lax\`. Nenhum script consegue ler esse cookie, por isso esta é a forma recomendada. O cookie exige o site e o servidor no mesmo domínio, como \`docs.example.com\` e \`ai.example.com\`. Se outro endereço criar o cookie, como \`login.example.com\`, ele precisa também de \`Domain=example.com\`. Um site em \`github.io\` precisa de um domínio próprio para isso, ou de \`tokenStorageKey\`.

O servidor de um repositório visitado é ignorado: só vale a configuração do próprio site publicado. As páginas HTML internas de um repositório visitado rodam isoladas deste site, sem acesso ao armazenamento dele nem à sessão do leitor. As páginas HTML do repositório a partir do qual o site foi gerado são do próprio site e não ficam isoladas, mesmo quando o site lê esse repositório pelo endereço: ele as lê no commit em que foi gerado, não como o repositório está naquele momento. Uma configuração inválida é avisada no chat, que nunca volta a pedir uma chave.

**O que o servidor recebe.** \`POST <url>/chat/completions\` com \`{ "model", "messages", "stream": true }\`, no formato chat-completions. A primeira mensagem, com o papel \`system\`, leva o texto da página aberta.

**O que ele responde.** Um \`text/event-stream\` com os pedaços da resposta:

\`\`\`text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
\`\`\`

\`401\` e \`403\` pedem para o leitor entrar na conta. \`408\`, \`425\`, \`429\`, \`500\`, \`502\`, \`503\` e \`504\` são tentados até 3 vezes. Os outros códigos mostram um erro.

**Exemplo em Node.js**, com a biblioteca \`jose\`:

\`\`\`js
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
    headers: { "Content-Type": "application/json", Authorization: \`Bearer \${process.env.OPENAI_API_KEY}\` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
\`\`\`

**Antes de publicar o servidor:**

1. Guarde a chave do provedor em uma variável de ambiente ou em um gerenciador de segredos, nunca no repositório ou no \`config.json\`.
2. Confira a assinatura com um algoritmo fixo, e o emissor, a audiência e a validade do JWT. Prefira tokens que duram minutos.
3. Aceite só o endereço do seu site em \`Origin\` e no CORS, nunca \`*\`, e só \`application/json\`.
4. Escolha o modelo e o tamanho da resposta no servidor, e limite o tamanho da requisição e as perguntas de cada pessoa.
5. Não devolva os erros do provedor e não registre tokens nem conversas.
6. Defina um limite de gasto no provedor.

## Servidor MCP

\`gitpagedocs mcp start\` sobe um servidor Model Context Protocol (stdio) expondo **22 tools** (sistema de arquivos, IA, geração/análise de docs) e **7 resources** (\`project://structure|docs|config|repository|readme|ai/providers|ai/models\`) para editores e agentes de IA.
`,
    configuration: `# Configuração

A configuração de runtime fica em \`gitpagedocs/config.json\`. Os textos da UI ficam ao lado, um arquivo por idioma.

## Uma configuração em vários arquivos (\`extends\`)

Qualquer arquivo de configuração pode indicar outros arquivos em \`extends\`, para que um arquivo grande vire vários pequenos: \`gitpagedocs/config.json\`, o \`config.json\` de uma versão, um arquivo de idioma em \`langs/\`, \`gitpagelayouts/config.json\` e o arquivo de configuração de um contêiner, aquele que o \`path\` de um item de \`routesHome\`, \`routesLinks\`, \`routesDownloads\`, \`routesCode\` ou \`routesMmd\` indica.

\`\`\`json
{
  "extends": ["config/site.json", "config/links.xml", "config/names.txt", "config/versions.ts"],
  "site": { "docsVersion": "1.0.0" }
}
\`\`\`

\`\`\`txt
# config/names.txt
site.name = Meu projeto
site.headerName = Documentação do meu projeto
\`\`\`

\`\`\`xml
<!-- config/links.xml -->
<config>
  <site>
    <projectLink>https://github.com/me/project</projectLink>
  </site>
</config>
\`\`\`

- \`extends\` recebe um caminho ou uma lista de caminhos, relativos ao arquivo que os indica. Um arquivo indicado pode indicar outros, até 4 níveis e 128 arquivos.
- Formatos: \`.json\`, \`.xml\`, \`.js\`, \`.mjs\`, \`.ts\`, \`.txt\` e \`.ini\`. Um \`.ini\` é um \`.txt\` com seções: as chaves depois de \`[site.footer]\` ficam dentro de \`site.footer\`, e \`[]\` volta ao topo. Arquivos de script são lidos como dados (\`export default { ... }\`) e nunca executados. Um \`.txt\` tem um \`caminho.da.chave = valor\` por linha; \`#\` e \`;\` começam um comentário. No XML o elemento raiz pode ter qualquer nome, um elemento só com texto é um valor, e uma lista é uma sequência de \`<item>\`.
- Todo arquivo de configuração aceita esses formatos, não só as partes: o arquivo principal (\`gitpagedocs/config.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` ou \`.ini\`, procurado nessa ordem), a configuração de uma versão, o pacote de um idioma, o índice de layouts e os seus templates. Para um arquivo que a configuração nomeia pelo caminho, a extensão do caminho diz o formato. As chaves são as mesmas, em camelCase, em todos os formatos.
- Um arquivo de idioma também pode indicar outro idioma pelo código, para partir dos textos dele e escrever só os que mudam: \`{ "extends": "en", "langmenu": { "backToTop": "Top" } }\`. Esse idioma é lido do arquivo que \`site.languages\` dá a ele, ou de \`langs/<idioma>.json\`, em qualquer formato, mesmo quando está desligado ou não está registrado. Um código e um caminho podem ficar na mesma lista, e um idioma pode estender um que estende outro.
- O arquivo de configuração de um contêiner é unido do mesmo jeito, e o guia dele o mostra em vários arquivos. Um arquivo \`.xml\` de um contêiner, a configuração ou um que ela indica, é escrito com os elementos daquele contêiner e indica cada arquivo em um elemento \`<extends>\`; um diagrama não tem XML próprio, então um \`.xml\` que ele indica segue a regra acima. Um caminho escrito dentro de um arquivo unido, como o \`file\` de um download, começa na pasta da configuração que a rota indica.
- Os arquivos são unidos na ordem em que são indicados: objetos são unidos chave a chave, listas são colocadas uma depois da outra, e para qualquer outro valor vence o arquivo que vem depois. As chaves do arquivo que tem \`extends\` são aplicadas por último.
- O arquivo precisa estar dentro da pasta da configuração que o indica: sem \`..\`, sem caminho absoluto e sem endereço da web.
- Quando um arquivo falta, não pode ser lido ou leva de volta a si mesmo, o site mostra uma página que diz qual é o arquivo, em vez de renderizar metade da documentação; o build do seu próprio site para com a mesma mensagem. Um arquivo de idioma com esse problema é ignorado, layouts com problema dão lugar aos oficiais, e um contêiner mostra a mensagem no lugar do conteúdo.
- Um arquivo sem \`extends\` é lido exatamente como antes.

## Idiomas (\`site.languages\` + \`langs/\`)

- \`site.languages\` em \`gitpagedocs/config.json\` liga (\`true\`) ou desliga (\`false\`) cada idioma, na ordem do menu: \`{ "languages": { "en": true, "pt": true, "es": false } }\`. Um idioma em \`false\` some do seletor de idiomas e seus textos não são carregados, mesmo que os docs existam.
- \`gitpagedocs/langs/<lang>.json\` guarda os textos daquele idioma: \`langmenu\` (cabeçalho, busca, visualizador de código, player de áudio, chat de IA e acesso aos docs) e \`translations\` (\`notFound\`, \`navigation\`, \`footer\`).
- Para adicionar um idioma, crie \`langs/<lang>.json\` e inclua \`"<lang>": true\` em \`site.languages\`.
- Um idioma pode partir de outro em vez de repetir todos os textos: \`langs/pt-BR.json\` com \`{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }\` tem todos os textos de \`pt\` e troca os que escreve. As regras estão na seção acima.
- Arquivos \`config.json\` antigos que ainda trazem \`site.langmenu\` / \`translations\` inline continuam funcionando; quando os dois existem, os arquivos de \`langs/\` prevalecem e qualquer chave ausente é preenchida a partir da versão atual.

## Seção \`site\`

Principais chaves:

- \`name\`: título do projeto no UI
- \`defaultLanguage\`: idioma padrão
- \`hideThemeSelector\`: oculta o seletor e fixa a família do tema; a troca claro/escuro continua disponível quando suportada
- \`headerControls\`: tira qualquer controle do cabeçalho, cada um pelo seu nome, mantendo o que ele faz
- \`defaultTheme\`: id do tema inicial
- \`defaultThemeMode\`: modo inicial (\`light\` ou \`dark\`)
- \`projectLink\`: URL de repositório para ações no cabeçalho
- \`docsVersion\`: versão inicial selecionada
- \`activeNavigation\`: habilita a navegação rápida e o atalho Ctrl+K
- \`focusMode.enabled\`: habilita modo foco/leitura
- \`icons\`: ícones do cabeçalho. \`icons.defaults\` guarda o que todos compartilham (\`reactIcon\`, \`colorDark\`, \`colorLight\`, \`size\`, \`imgDark\`, \`imgLight\`, \`imgWidth\`, \`imgHeight\`) e cada ícone define seu \`tag\` e o que muda (\`null\` remove um campo). As chaves planas de versões anteriores (\`IconNavMenuOpenReactIconesTag\`, …) não são mais lidas.
- \`layoutsConfigPath\`: fallback remoto para layouts
- \`rendering\`: URL canônica publicada

## Posição da navegação de documentos

Configure o grupo de botões do rodapé em \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "documentNavigation": { "enabled": true, "position": "center", "display": "icon" } } }
\`\`\`

\`position\` aceita \`left\`, \`center\` ou \`right\`; o padrão é \`center\` (centro). Valores ausentes ou inválidos usam esse padrão. Anterior, Próximo e Voltar ao topo permanecem juntos nessa ordem, com o mesmo alinhamento no desktop e no celular. Essa opção posiciona o grupo; \`site.backToTop\` continua determinando quando a seta aparece. Ela não reposiciona a seta do guia de introdução.

\`enabled: false\` tira Anterior e Próximo, e Voltar ao topo mantém o lugar. \`display\` desenha os dois como ícone (\`icon\`, o padrão) ou como texto (\`text\`); os ícones são \`site.icons.documentPrevious\` e \`site.icons.documentNext\`, e o texto é o do idioma. \`mode\` escolhe por quais documentos eles passam; veja Containers paginados.

Desde a 0.0.29, o grupo fica dentro do contêiner Markdown, após seu conteúdo, com 8px de separação no fluxo normal para não cobrir texto, tabelas ou código. Os botões com ícones seguem o padrão de copiar/baixar: 36 × 36 pixels CSS no desktop e 44 × 44 em telas de toque e em telas de até 640px de largura, com 6px entre botões; rótulos de texto podem expandir os botões. Em páginas com vários blocos Markdown, o grupo fica no último bloco Markdown visível. Sem Markdown visível, os controles permanecem após o conteúdo da página, em vez de desaparecerem.

## Voltar ao topo em páginas longas

A seta de voltar ao topo nas páginas de documentação e em \`/introduction-guide\` é controlada por \`site.backToTop\` em \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "backToTop": { "enabled": true, "minPageHeightViewports": 3 } } }
\`\`\`

Por padrão, a seta fica habilitada somente em uma página com rolagem cuja altura total seja pelo menos três vezes a altura da área visível do navegador. Use \`enabled: false\` para ocultá-la. \`minPageHeightViewports\` aceita um número finito maior que \`1\`; valores ausentes ou inválidos usam \`3\`. Por exemplo, \`4\` exige uma página com pelo menos quatro alturas da área visível. O limiar mede a altura total da página, não a distância já percorrida. A mesma configuração controla as páginas de documentação e o guia de introdução.

${CONTAINER_BACK_TO_TOP_DOCS.pt}

## Controles de idioma, tema, foco, navegação rápida, PDF e documentos

Em \`gitpagedocs/config.json\`, estas entradas de \`site.icons\` configuram idioma, tema, versão, foco, navegação Ctrl+K, ações PDF e navegação no rodapé dos documentos. Os nove controles usam React Icons por padrão:

\`\`\`json
{
  "site": {
    "icons": {
      "languageSelector": {
        "reactIcon": true, "tag": "SiGoogletranslate", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "themeSelector": {
        "reactIcon": true, "tag": "LuPencil", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "focusMode": {
        "reactIcon": true, "tag": "LuScanEye", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "versionSelector": {
        "reactIcon": true, "tag": "LuGitBranch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "quickNavigation": {
        "reactIcon": true, "tag": "LuSearch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfDownload": {
        "reactIcon": true, "tag": "LuDownload", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfOpenInNewTab": {
        "reactIcon": true, "tag": "LuExternalLink", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentPrevious": {
        "reactIcon": true, "tag": "LuChevronLeft", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentNext": {
        "reactIcon": true, "tag": "LuChevronRight", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      }
    }
  }
}
\`\`\`

Cada controle é independente: \`reactIcon: true\` mostra o ícone (padrão); \`false\` exibe texto. Personalize \`tag\`, \`size\`, \`colorDark\` e \`colorLight\` por controle; \`currentColor\` acompanha o tema ativo. Controles com ícone mantêm seus nomes acessíveis, e seletores mantêm os menus. O atalho Ctrl+K continua disponível. \`site.focusMode.enabled\` ainda habilita o modo foco; \`site.icons.focusMode\` só altera a aparência do botão. \`site.icons.pdfDownload\` e \`site.icons.pdfOpenInNewTab\` selecionam texto ou ícone de forma independente; as opções correspondentes em \`site.pdf\` e no \`pdf\` da rota controlam a disponibilidade de cada ação.

Configs compactos podem mover valores comuns para \`site.icons.defaults\`; campos omitidos herdam esses defaults. Defina \`reactIcon: false\` em uma entrada específica para substituir o ícone padrão por texto.

## Seção \`versionControl\`

\`site.icons.versionSelector\` usa \`LuGitBranch\` por padrão. Defina \`reactIcon: false\` para mostrar o texto da versão selecionada; \`true\` mostra o ícone. Personalize os mesmos campos \`tag\`, \`size\`, \`colorDark\` e \`colorLight\`. O seletor aparece somente quando há mais de uma versão de documentação, preserva o nome acessível localizado do seletor e mostra a versão selecionada no tooltip.

\`versionControl.versions\` define:

- \`id\`: identificador da versão
- \`path\`: caminho do config da versão
- links opcionais (\`projectLink\`, \`branch\`, \`release\`, \`commit\`)
- metadados opcionais do source viewer (\`sourceViewer\`, \`sourceViewerPath\`)

### Links nomeados do repositório

Cada entrada de versão pode definir \`branch\`, \`release\` e \`commit\` como listas de \`{ "name": "Nome exibido", "url": "https://..." }\`. Adicione quantos links forem necessários em cada categoria. \`name\` é o texto exibido, incluindo caracteres Unicode e acentos, e a ordem configurada é preservada. \`projectLink\` continua sendo uma única URL do repositório.

Mescle a entrada histórica \`0.0.16\` abaixo em \`versionControl.versions\`, no arquivo \`gitpagedocs/config.json\`; preserve as outras versões e campos. As URLs de releases e commits correspondem ao histórico publicado do projeto. \`develop\` é apenas um exemplo: substitua \`YOUR_OWNER\`/\`YOUR_REPOSITORY\` e crie ou escolha essa branch no seu repositório antes de usar sua URL.

\`\`\`json
{
  "id": "0.0.16",
  "path": "gitpagedocs/docs/versions/0.0.16/config.json",
  "branch": [
    {
      "name": "main",
      "url": "https://github.com/Vidigal-code/git-page-docs/tree/main"
    },
    {
      "name": "develop (example)",
      "url": "https://github.com/YOUR_OWNER/YOUR_REPOSITORY/tree/develop"
    }
  ],
  "release": [
    {
      "name": "v0.0.16",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.16"
    },
    {
      "name": "v0.0.15",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.15"
    }
  ],
  "commit": [
    {
      "name": "Guide • cd34292",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/cd342928a6650a664d27d68a0c7184557a9291fd"
    },
    {
      "name": "Filesystem • db0d756",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/db0d75677b81e965c03f8c6d9b4881fb1b7d96fa"
    }
  ]
}
\`\`\`

Uma lista vazia oculta a categoria. Strings antigas com uma única URL continuam funcionando, como \`"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"\`; elas usam o rótulo traduzido da categoria. Entradas nomeadas mantêm o rótulo do autor quando o idioma da interface muda. Espaços nas extremidades são removidos; nomes/URLs vazios e entradas malformadas são ignorados. Links exatamente duplicados na mesma categoria aparecem uma vez, preservando a primeira ocorrência.

Use URLs HTTP(S), preferencialmente absolutas para repositórios externos. Links relativos seguros continuam aceitos e são resolvidos a partir da URL atual da página do visualizador, não da raiz do repositório Git. Esquemas não permitidos, como \`javascript:\` e \`data:\`, são omitidos. A validação do link não verifica se a branch, release ou commit existe; mantenha os destinos atualizados.

O botão de links da versão abre um diálogo responsivo para a versão ativa da documentação, agrupado em Branch, Release e Commit. Grupos vazios são omitidos; quando os três estão vazios, o botão de links não aparece. Listas longas rolam dentro do diálogo, e cores, bordas e superfícies acompanham o tema selecionado. Use Tab/Shift+Tab e Enter para navegar pelos links, ou Escape/o botão de fechar para sair. Os links são âncoras nativas que abrem outra aba com \`noopener noreferrer\`; eles não alteram a versão selecionada da documentação. Configure o ícone ou imagem do botão (reactIcon: false usa uma imagem configurada; sem imagem, mantém o ícone) em \`site.icons.versionLinks\`, com os mesmos campos de aparência dos outros controles do cabeçalho.

## Navegação e rotas

- \`routes\`: caminhos markdown por idioma (legado)
- \`menusHeader\`: menu hierarquico
- \`translations\`: labels de UI para not-found e navegação

## Autorização (config de versão)

- \`auth\`: configurações globais de autorização para a versão
- \`auth.accessKeys\`: mapa de chaves usado por \`authorization.accessKeyId\`
- \`auth.rolesStorageKey\`: chave de localStorage para bootstrap de papeis
- \`auth.providers\`: adaptadores de provedor (\`authjs\`, \`clerk\`, \`firebase\`, \`jwt\`)

## Tipos de conteúdo (config de versão)

Configs de versão suportam múltiplos tipos:

- \`routesMd\`: Rotas markdown com \`title\`, \`description\` (centralizados via \`titlePosition\`, \`descriptionPosition\`)
- \`routesSourceViewer\`: Containers de código fonte com \`sourceViewer: true\` e \`sourceViewerPath\`
- \`routesHtml\`: Caminhos de páginas HTML por idioma
- \`routesVideo\`: Config de vídeo com \`video.videoType\` (youtube, vimeo, mp4, etc.) e \`video.pathVideo\`
- \`routesAudio\`: Config de áudio com \`audio.audioType\` (youtube, mp3, etc.) e \`audio.pathAudio\`
- \`routesPdf\`: PDF com \`pdf.pathPdf\` por idioma; consulte Documentos PDF.
- \`authorization\` (md/html/vídeo): guarda de acesso por chave, papeis e autenticação externa
- \`menusHeaderMd\`, \`menusHeaderSourceViewer\`, \`menusHeaderHtml\`, \`menusHeaderVideo\`, \`menusHeaderAudio\`, \`menusHeaderPdf\`: menus por tipo
- \`hierarchyPage\`: ordem dos containers na página \`{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }\`
- \`hierarchyMenu\`: ordem das seções do menu \`{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }\`

Cada rota pode incluir \`title\`, \`description\` (por idioma), \`titleCss\`, \`titlePosition: "center"\`, \`descriptionPosition: "center"\`, \`titleIsVisible\`, \`descriptionIsVisible\`.

Configurações que todas as rotas compartilham ficam uma única vez em \`routeDefaults\`, no topo do config da versão; cada rota guarda só os próprios valores, e um valor escrito na rota vence o \`routeDefaults\`.

## Variáveis por rota (blockLink, container, url, browseAll)

Opções por rota em \`routesMd\`, \`routesHtml\` e \`routesVideo\`:

- **\`blockLink\`** (padrão: true) – Para HTML: se true, links abrem em nova aba (\`target="_blank"\`); se false, no próprio contexto.
- **\`container\`** – \`"full"\` = altura automática; numero (ex: \`500\`) = altura fixa em px com overflow auto. Aplica-se aos containers Markdown e HTML.
- **\`url\`** – Apenas em \`routesHtml\`: \`Record<LanguageCode, string>\` com URLs externas. Quando definido, o iframe usa \`src={url}\` em vez de HTML local via \`srcDoc\`. Rotas com \`url\` não geram arquivos HTML locais.
- **\`browseAll\`** (padrão: false) – Se true, o container mostra botões Anterior/Próximo para navegar entre todos os itens daquele tipo.

Opções dos containers lista cada opção de uma rota com os containers que a aceitam, e os botões e as ações que um container tem.

## Tipos de conteúdo: path vs url (HTML)

- **Markdown (\`routesMd\`)**: usa \`path\` apontando para arquivos \`.md\` locais.
- **HTML (\`routesHtml\`)**: usa \`path\` para arquivos HTML locais (sem extensão .html no config) ou \`url\` para URLs externas. Com \`url\`, o iframe carrega a página externa; nenhum arquivo local é gerado. A página aparece inteira e funciona como fora da documentação (scripts, formulários, diálogos e downloads), o que serve para um console de API como o Swagger rodando no seu próprio servidor. Só endereços \`http\` e \`https\` são renderizados. Quem decide se a página pode ser incorporada é o site dela: um que envia \`X-Frame-Options\` ou uma política \`frame-ancestors\` (o GitHub envia) fica em branco, por isso um link abaixo do quadro sempre abre a página em nova aba. O quadro tem a altura da tela, a menos que a rota defina \`container\`. Aberta sozinha (\`only=html\`), uma página HTML, embutida ou de outro endereço, ocupa a tela inteira, qualquer que seja o \`container\`, sem o cartão e o link em volta. O HTML da documentação do próprio site roda junto com o site; um site publicado que lê o próprio repositório pelo endereço dele (\`/OWNER/REPOSITORY\`) trata esse HTML da mesma forma, porque o build registra o repositório e o commit a partir dos quais o site foi gerado, e o site lê esse repositório nesse commit. Na barra de ferramentas do dispositivo (device toolbar) das versões recentes do Chrome (a 159 faz isso, a 148 não), uma página no quadro que roda separada da documentação (uma página de outro site, ou o HTML de um repositório que o site apenas visita) aparece menor que o quadro quando a proporção de pixels escolhida na barra é maior que a da tela, porque a barra dá a essa página uma área reduzida na mesma proporção. É um efeito da barra, não da página: com a proporção de pixels da tela (1 em uma tela a 100%), o quadro é preenchido.

\`\`\`json
{
  "routesHtml": [
    { "id": 94, "url": { "en": "https://api.example.com/swagger/", "pt": "https://api.example.com/swagger/" }, "fullscreenEnabled": true }
  ]
}
\`\`\`

- **Vídeo (\`routesVideo\`)**: usa \`video.pathVideo\` e \`video.videoType\` (youtube, vimeo, mp4, etc.).

## Variáveis de ambiente

- \`GITPAGEDOCS_REPOSITORY_SEARCH\`: \`true\` faz da página inicial a busca de repositórios e \`false\` a documentação; sem a variável, um build do GitHub Pages busca repositórios e qualquer outro abre a documentação
- \`GITHUB_ACTIONS\`: ativa comportamento específico de GitHub Pages

## Comportamento do site e padrões

| Chave | Padrão / finalidade |
| --- | --- |
| \`activeNavigation\` | true; navegação rápida e atalho Ctrl+K |
| \`focusMode\` | Habilitação geral (true) e controles independentes de cópia, download, seção e documento; consulte Modo foco |
| \`pdf\` | Habilitação geral, prévia, download e nova aba; todos true |
| \`containerPagination\` | Ativo; abaixo/à direita, quatro ícones e contador; consulte Containers paginados |
| \`containerMode\` | \`allowedModes\` lista os estilos que o site permite: \`classic\`, os cartões do tema, e \`modern\`, uma página plana cujo visual inteiro é configurado em \`modern\`; veja Estilo Modern dos containers abaixo. Um site que permite os dois começa em \`defaultMode\` (\`classic\` por padrão) e, com \`enabled: true\`, o leitor escolhe pelo controle de estilo ou por \`?containerMode=modern\` e \`?containerMode=classic\`; use \`enabled: false\` para fixar o padrão. Um site que permite um só estilo, \`["classic"]\` ou \`["modern"]\`, é sempre desenhado nele: nenhum controle de estilo é mostrado e o endereço não muda nada. Personalize \`site.icons.containerModeSelector\` e as chaves de idioma \`containerModeSelector\`, \`containerModeClassic\` e \`containerModeModern\`. |
| \`jsonContext\` | A documentação inteira de cada idioma em um arquivo JSON, escrito junto com o site e mostrado quando o endereço o pede com \`?jsoncontext=<nome do arquivo>\` ou quando o botão do cabeçalho o abre; veja Contexto JSON abaixo. \`enabled\`, \`fileName\`, \`siteAddress\`, \`versions\`, \`indent\`, \`maxFileCharacters\`, \`view\`, \`include\` e \`contentTypes\` definem o que ele leva |
| \`containerBackToTop\` | Desligado; um botão no fim de um container que volta ao topo de uma página longa; consulte Voltar ao topo no fim de um container |
| \`containerActions\` | À direita, as quatro; o que se faz com um container: copiar, baixar, abrir sozinho e tela inteira, com os ícones; consulte Opções dos containers |
| \`containerButtons\` | No centro, embaixo do conteúdo; onde ficam os botões que um autor põe em um container; consulte Opções dos containers |
| \`documentNavigation\` | Aparece no centro, com ícones; Anterior e Próximo: \`enabled\`, \`position\`, \`display\` e \`mode\`; consulte Posição da navegação de documentos |
| \`markdownMarkers\` | Ativo; cores do tema para alvos realçados e links no índice; consulte Marcadores de Markdown |
| \`nestedMenusEnabled\` | true; árvore recursiva, ou destinos em lista plana quando false |
| \`routeGuide\` | true; breadcrumbs, com sobrescrita por padrão da versão e rota Markdown |
| \`accessibility\` | Habilitado por padrão; opções de narração na página Acessibilidade |
| \`hideThemeSelector\` | false; true fixa a família de defaultTheme e oculta seu seletor, mantendo os modos claro/escuro suportados |
| \`headerControls\` | Todo controle é desenhado; \`false\` tira um deles do cabeçalho, em qualquer tela: \`projectLink\`, \`versionLinks\`, \`info\`, \`preview\`, \`jsonContext\`, \`audioPlayer\`, \`quickNavigation\`, \`versionSelector\`, \`languageSelector\`, \`containerModeSelector\`, \`themeSelector\` e \`themeModeToggle\`. Um controle retirado mantém o que faz: Ctrl+K continua abrindo a navegação rápida, um endereço continua nomeando a versão, o idioma, o tema, seu modo e o estilo dos containers, e \`?jsoncontext=\` continua mostrando o contexto JSON. Só a música de fundo, que nada mais toca, para junto com seu botão. O modo foco é desligado com \`focusMode.enabled\` |
| \`footerEnabled\` | true; exibe o rodapé |
| \`footerLinkName / footerLinkUrl\` | Texto e destino do link do rodapé |
| \`footerDateMode / footerDateCustom\` | browser, year ou custom; custom usa o texto configurado |
| \`headerName / iconPath\` | Marca do cabeçalho e caminho do ícone do site |
| \`audioPlayerEnabled\` | true; controles de áudio de fundo |
| \`audioAutoPlayOnLoad\` | false; autoplay depende da política do navegador |
| \`audioLoopEnabled / audioSequentialPlayback\` | false; repetir faixa / avançar faixas nativas |
| \`audioAllowUserChoice\` | Permite escolher faixa quando a playlist tem várias entradas |
| \`audioTracks\` | Objetos com url, type e title por idioma |
| \`audioPopoverHideSource / audioPopoverShowMinutes\` | false / true; origem e duração de faixas nativas |
| \`audioPopoverSourceCustomLabel\` | Texto opcional da origem por idioma |
| \`mediaExclusivePlayback\` | true; um áudio entre narração, rádio, faixas e vídeo |
| \`aiChatEnabled / aiChatAutoLockSeconds\` | true / 10; exibe chat e bloqueia por inatividade (0 desativa temporizador) |
| \`aiChatEraseOnLock\` | true; o tempo sem uso apaga as conversas, as chaves e a senha; o cadeado só bloqueia |
| \`aiChatServer\` | Servidor do site que responde o chat: url, model, tokenEndpoint, tokenStorageKey e loginUrl |
| \`docsAccess\` | enabled e publicKey configuram o bloqueio da documentação; arquivos públicos continuam públicos |
| \`routeGuideBrandPositionDefault / routeGuideBrandContainerTopDefault\` | center / false; posição do sumário de títulos, separado dos breadcrumbs |
| \`routeGuideBrandAlignmentDefault\` | Não definido; \`left\`, \`center\` ou \`right\` alinha as entradas de todo sumário de títulos em qualquer largura de tela. Sem ele, ficam centralizadas quando a posição é \`center\` e em telas de até 1024 pixels CSS de largura, e à esquerda nos demais casos |
| \`tocScrollMaxHeightDesktop\` | min(65vh, 400px); limite configurado de rolagem do sumário. Desde a 0.0.25, guias laterais em telas com mais de 1024 pixels CSS usam a altura disponível da janela; os demais layouts mantêm suas regras anteriores |
| \`tocScrollMaxHeightMobile\` | min(45vh, 280px); limite de rolagem do sumário móvel, sem alteração pela regra do guia lateral desktop |

${MODERN_STYLE_DOCS.pt}
${JSON_CONTEXT_DOCS.pt}
## Adicionar versão ou documento

Crie a pasta da versão com seu config e registre-a em \`versionControl.versions\` com \`id\` e \`path\`. Adicione uma entrada \`routesMd\` com ID único e caminhos por idioma; acrescente destinos correspondentes no menu. Use \`routeDefaults\` para valores compartilhados pelas rotas; campos explícitos da rota prevalecem. Consulte Navegação para submenus e sobrescritas de \`routeGuide\`.

Opções visuais são configuração pública. Nunca coloque credenciais de provedor ou chaves privadas no JSON do site. Os exemplos de Rotas autorizadas demonstram controles no cliente, não proteção de arquivos para download no servidor.

A entrada \`quickNavigation\` controla a aparência em ícone/texto do botão Ctrl+K. O atalho de teclado e o painel de busca permanecem disponíveis.
`,
    deployment: `# Publicação

Escolha o visualizador oficial para um repositório público, publique seu próprio GitHub Pages ou hospede um export estático compilado do runtime.

## Visualizador oficial

Faça commit da pasta \`gitpagedocs/\` gerada no repositório público. Abra \`https://vidigal-code.github.io/git-page-docs/OWNER/REPOSITORY/\` e escolha versão e idioma. O visualizador busca configuração e conteúdo no repositório. Essa URL não torna público um repositório privado.

## Seu site no GitHub Pages

Requisitos: repositório Git, origin GitHub, permissão de push e GitHub CLI autenticado (\`gh auth login\`) quando a CLI configura o Pages.

\`\`\`bash
npx gitpagedocs pages deploy --owner OWNER --repo REPOSITORY
\`\`\`

O fluxo confirma o destino, grava o site inicial quando o projeto não tem documentação e \`.github/workflows/gitpagedocs-pages.yml\`, faz commit e push e solicita GitHub Actions como fonte do Pages. Para mudar apenas a fonte, use \`npx gitpagedocs pages actions\`. Para publicar em subcaminho, passe \`--path docs\`.

A página inicial do site publicado é a documentação do projeto, cada versão também tem um endereço próprio (\`/v/VERSION/\`) e um endereço desconhecido mostra a página 404 do site. Um workflow com esse nome que dizia outra coisa é substituído, e a CLI diz como ler o que ele dizia.

Acompanhe o GitHub Actions até o deploy terminar; a URL impressa pela CLI pode aparecer antes do fim do build remoto. Sites de projeto normalmente usam \`https://OWNER.github.io/REPOSITORY/\`; sites de usuário/organização usam a raiz do repositório \`OWNER.github.io\`.

## Contrato do build

O workflow instala dependências do workspace com pnpm fixado, compila o visualizador e envia o artefato estático com as actions oficiais do Pages. O job de deploy exige \`pages: write\`, \`id-token: write\` e o ambiente \`github-pages\`.

- \`GITHUB_ACTIONS=true\` ativa export estático do Next.js.
- \`GITHUB_REPOSITORY=OWNER/REPOSITORY\` determina a base do repositório. Com \`GITHUB_SHA\`, que o GitHub Actions define com o commit do build, também diz ao site de qual repositório e de qual commit ele foi gerado: lido pelo endereço (\`/OWNER/REPOSITORY\`), esse repositório é a documentação do próprio site, lida nesse commit, seja qual for o conteúdo posterior do repositório, e as páginas HTML dela rodam junto com o site, não isoladas como as de um repositório visitado. Um build sem \`GITHUB_SHA\` lê esse repositório como qualquer repositório visitado. Um build que conhece o seu commit também guarda, em \`site-files.json\`, cada arquivo que a documentação desse repositório pede, como esse commit o tem, quando a pasta em que ele roda, ou a que \`GITHUB_WORKSPACE\` indica, é um clone que tem o commit: a página desse repositório carrega então com uma única requisição ao site, e só pede ao GitHub o que o build não guardou, como outra versão.
- \`GITPAGEDOCS_REPOSITORY_SEARCH\` diz o que é a página inicial: a busca de repositórios (\`true\`) ou a documentação, com uma página para cada versão (\`false\`, a escolha do workflow que a CLI grava). Sem a variável, um build com \`GITHUB_ACTIONS=true\` busca repositórios.
- \`GITPAGEDOCS_BASE_PATH\` sobrescreve explicitamente a base; \`GITPAGEDOCS_PATH\` define o subcaminho dos docs.
- \`GITPAGEDOCS_DIST_DIR\` separa saídas de build/dev quando há dois servidores locais.

\`pnpm build\` sem o ambiente do Pages produz um build de produção Next.js; sozinho não valida export estático. Preserve \`.nojekyll\` ao hospedar o export no Pages.

## Export independente

Em um checkout do runtime com dependências instaladas, \`node cli/index.mjs --home --output gitpagedocshome --no-interactive\` compila \`frontend/\` e empacota uma distribuição estática. \`--search true\` ativa a busca inicial de repositórios. A saída inclui arquivos estáticos, README, Dockerfile e exemplo de ambiente; a pasta de destino é recriada. Um servidor estático serve os arquivos; alterar configuração de ambiente usada no build exige nova compilação.

## Releases npm para mantenedores

O monorepo publica \`@gitpagedocs/tools\`, \`@gitpagedocs/mcp\` e \`@gitpagedocs/cli\`; raiz e frontend são privados. O \`npm-publish.yml\` atual roda em pushes para \`main\` e ignora uma versão da CLI já publicada. Usa o secret \`NPM_TOKEN\` do repositório e deixa os pacotes em espera no npm: eles são publicados quando um mantenedor os aprova em npmjs.com, na aba Staged Packages das configurações da conta. Criar somente uma release no GitHub não é seu gatilho.

Sincronize versões e dependências internas, regenere docs/baselines, execute typecheck, lint, testes, smoke, build e Playwright e revise antes do push. Confirme as três versões no npm e o resultado do Pages.
`,
    architecture: `# Arquitetura

O projeto e organizado por fronteiras de feature e responsabilidades do runtime.

## Pacotes

- **frontend/** — visualizador Next.js (Feature-Sliced: app / widgets / features / entities / shared); export estatico.
- **cli/** — o bin publicado \`gitpagedocs\`. \`cli/src/\` guarda os comandos (\`commands/\`), as conversas que eles compartilham (\`flows/\`) e o que eles usam (\`ai/\`, \`config/\`, \`site/\`, \`publish/\`, \`ui/\`); o gerador do site inicial continua em \`builders/\`, \`content/\` e \`data/\`.
- **tools/** — \`@gitpagedocs/tools\`: ai/ security/ crypto/ cache/ config/ logger/ errors/ filesystem/ documentation/ i18n/ ports/.
- **mcp/** — \`@gitpagedocs/mcp\`: ferramentas + recursos MCP que delegam ao tools/.

## Modulos principais (frontend)

- \`frontend/src/app/[[...repo]]/page.tsx\` — parser de rota, generateStaticParams, seleção de shell.
- \`frontend/src/entities/docs/api/load-docs-data.ts\` — config local/remota, versão, parse markdown, layouts + temas.
- \`frontend/src/widgets/docs-shell/docs-shell.tsx\` — UI, estado idioma/versão/tema, sync de URL, montagem do chat de IA.

## Segurança: credenciais de IA só de sessão

O console \`/ai\` e o chat drawer exigem uma senha local que deriva (PBKDF2) uma chave AES-256-GCM; as chaves ficam criptografadas na memória da página e só são descriptografadas a cada requisição. Após \`site.aiChatAutoLockSeconds\` segundos sem uso (padrão 10; \`0\` desativa), as conversas, as chaves e a senha são apagadas. O cadeado do chat só bloqueia: chaves e conversas ficam criptografadas até a senha ser digitada. Com \`site.aiChatEraseOnLock: false\`, o cofre criptografado fica no \`sessionStorage\` até a aba fechar e só a senha é pedida de novo. Com \`site.aiChatServer\`, a chave do provedor fica no seu servidor e nunca chega ao navegador. Na CLI, a chave nunca é gravada em disco: vem da variável de ambiente do provedor ou de um prompt mascarado, fica selada em memória naquela execução e é destruída quando o comando termina; chaves guardadas por versões anteriores são apagadas na execução seguinte. Todo provedor recebe a chave em um cabeçalho da requisição, nunca na URL.

## Fluxo de dados

1. A rota chega (\`/owner/repo/v/x.y.z\` ou equivalente local)
2. O config e resolvido (local ou remoto)
3. Config de versão sobrescreve rotas/menus base
4. Markdown e carregado e convertido para HTML
5. Template de layout e resolvido e aplicado em CSS vars
6. Shell renderiza conteúdo e controles

## Pontos de resiliencia

- fallback de carga para layouts/templates
- carregamento de markdown por idioma com fallback de erro
- sincronização de linguagem/versão/tema via localStorage
`,
    githubIssuesProjects: `# GitHub Issues e Projects

Aprenda a usar GitHub Issues e Projects para gerenciar seu trabalho.

## Conceitos

- Issues para rastrear tarefas e bugs
- Projects para visualizar e organizar o trabalho
- Workflows recomendados para equipes
`,
    gitIntroduction: `# Introducao ao Git

Conceitos basicos de Git para iniciantes.

## Comandos essenciais

- \`git init\` - iniciar repositório
- \`git add\` - preparar alteracoes
- \`git commit\` - registrar commit
- \`git push\` - enviar para remoto
`,
    authorizedRoutes: `# Rotas autorizadas

Proteja rotas por chave de acesso, papeis obrigatorios e provedores externos.

## Local do config de versão

Configure em:

- \`gitpagedocs/docs/versions/<versao>/config.json\`

## Seção global auth

Use \`auth\` no topo do config de versão:

- \`accessKeys\`: mapa de ids de chave para segredo esperado
- \`rolesStorageKey\`: chave de localStorage para bootstrap de papeis
- \`providers\`: lista de provedores externos (\`authjs\`, \`clerk\`, \`firebase\`, \`jwt\`)

## Autorização por rota

Dentro de cada rota (\`routesMd\`, \`routesHtml\`, \`routesVideo\`):

- \`authorization.accessKeyId\`
- \`authorization.requiredRoles\`
- \`authorization.requireExternalAuth\`
- \`authorization.allowedProviders\`

## Fases

### Fase A - Chave de acesso

Defina \`authorization.accessKeyId\` e a chave correspondente em \`auth.accessKeys\`.

### Fase B - Papeis

Defina \`authorization.requiredRoles\` com um ou mais papeis.

Os papeis podem vir de:

- query param \`?authRoles=admin,maintainer\`
- localStorage (\`rolesStorageKey\`)
- claims de provedores externos

### Fase C - Provedores externos

Defina \`authorization.requireExternalAuth=true\` e opcionalmente \`allowedProviders\`.

Adaptadores suportados:

- Auth.js (\`type: "authjs"\`)
- Clerk (\`type: "clerk"\`)
- Firebase Auth (\`type: "firebase"\`)
- JWT custom (\`type: "jwt"\`)
`,
    themes: `# Temas e layouts

A busca de repositórios leva o tema e o modo claro/escuro selecionados para a documentação de destino. Se o tema existir no catálogo de destino, ele continua selecionado. Caso contrário, o visualizador usa o tema e o modo padrão configurados nessa documentação.

Temas são templates JSON mapeados por \`gitpagelayouts/config.json\`.

## Arquivos

- \`gitpagelayouts/config.json\`
- \`gitpagelayouts/templates/*.json\`

## Modelo de template

Cada template normalmente contém:

- \`id\`, \`name\`, \`author\`, \`version\`
- \`mode\` e metadados de par dark/light
- \`colors\`
- \`typography\`
- tokens de \`components\`
- \`animations\`

## Comportamento em runtime

- tema ativo vem de config/usuário
- toggle light/dark resolve o tema pareado por referência
- variáveis CSS são geradas dos tokens do template

## Boas práticas

- mantenha contraste acessível
- padronize escala de espaço e borda
- ofereça variantes dark e light quando possível

## Escolher e personalizar

Escolha um tema pelo seletor ou configure \`site.defaultTheme\` com seu ID exato. \`defaultThemeMode\` define o modo inicial claro/escuro. Com mais de um tema instalado, o seletor tem um campo que os pesquisa pelo nome.

Com \`hideThemeSelector: true\`, \`defaultTheme\` fixa a família do tema e o seletor permanece oculto. Outro tema vindo da URL, do armazenamento salvo ou de outra aba não pode substituir essa família. O botão claro/escuro continua disponível quando o catálogo contém um par compatível. \`defaultThemeMode\` é o padrão inicial; um modo válido da URL, do armazenamento ou escolhido pelo botão pode selecionar uma das variantes suportadas. A escolha do modo permanece ao navegar e recarregar. Com \`false\` ou a opção ausente, o leitor também pode escolher outra família de tema.

Use o ID de um tema instalado e um par claro/escuro compatível. Um padrão ausente ou inválido continua usando o primeiro tema disponível; um tema sem par compatível mantém seu modo disponível.

No seu repositório, execute a CLI com \`--layoutconfig\`, edite o template gerado e mantenha o ID coerente com \`gitpagelayouts/config.json\`. O conteúdo da rota e \`site.icons\` são independentes do catálogo de temas. Use \`currentColor\` para ícones que herdam a cor do texto ou configure cores claras/escuras com contraste suficiente.

Ao contribuir no Git Page Docs, a fonte autoral é a pasta \`gitpagelayouts/source/\`, uma configuração em vários arquivos unidos por \`extends\`: \`base.json\` define valores compartilhados, cada \`layouts/<família>.json\` guarda os layouts de uma família de temas, e \`config.json\` indica esses arquivos e guarda \`fallbackLayoutIds\`. Um layout não repete outro: ele o indica pelo id em \`extends\` e escreve só o que muda, e os textos de \`overrides\` indicam as cores da paleta (\`{primary}\`), de modo que o layout escuro e o claro de uma família compartilham uma só descrição do fundo. Execute \`pnpm layouts:sync\` para gerar \`gitpagelayouts/config.json\`, os templates e a documentação. Edições diretas nos templates gerados podem ser substituídas pela sincronização.

${THEME_LOOK_DOCS.pt}
${THEME_BACKGROUND_DOCS.pt}
`,
    mcp: `# Servidor MCP

O servidor Model Context Protocol expõe 22 tools e 7 resources por **stdio**. Ele inicia como processo filho do cliente MCP. Não abre porta HTTP nem executa um daemon em segundo plano.

## Instalar e conectar

Use Node.js 22.12+ para iniciar o servidor pela CLI (o servidor sozinho funciona com Node.js 20+). Instale a CLI no projeto com \`npm install --save-dev @gitpagedocs/cli\`; ela inclui o servidor e o runtime TypeScript. A instalação global também permite \`gitpagedocs mcp start\`. Para execução avulsa, use \`npx --yes @gitpagedocs/cli mcp start\`.

No VS Code, crie \`.vscode/mcp.json\` com a configuração abaixo. A pasta de trabalho do processo é a raiz do projeto; o comando MCP não possui flags \`--root\` ou \`--cwd\`.

\`\`\`json
{
  "servers": {
    "gitpagedocs": {
      "type": "stdio",
      "command": "node",
      "args": [
        "\${workspaceFolder}/node_modules/@gitpagedocs/cli/index.mjs",
        "mcp",
        "start"
      ],
      "cwd": "\${workspaceFolder}"
    }
  }
}
\`\`\`

Abra os controles de servidor MCP do cliente, inicie GitPageDocs e liste tools/resources. Teste \`list_files\` com \`{"path":".","recursive":false}\` e leia \`project://readme\`. Essas operações não precisam de chave de provedor. Um terminal iniciado com \`mcp start\` aguarda JSON-RPC; texto comum no stdin não é um comando de chat. Em um checkout do código, a entrada direta é \`node --import tsx mcp/src/bin.ts\`, não \`index.ts\`.

## Configurar um provedor

As chamadas de provedor leem credenciais do ambiente do processo MCP. O servidor nunca guarda a chave, e uma chave devolvida pelo provedor vira \`[redacted]\` no erro enviado ao cliente. O MCP não carrega \`.env\` automaticamente. Use o recurso de entrada protegida/segredos do cliente para injetar variáveis; nunca grave chaves reais em configuração versionada. Reinicie o processo MCP após alterar seu ambiente.

Selecione o provedor com \`configure_ai_provider\` ou pelo arquivo \`.gitpagedocs-mcp.json\` na raiz do projeto:

\`\`\`json
{
  "provider": "ollama",
  "model": "llama3"
}
\`\`\`

| Provider | Environment |
| --- | --- |
| \`openai\` | \`OPENAI_API_KEY\` |
| \`anthropic\` | \`ANTHROPIC_API_KEY / CLAUDE_API_KEY\` |
| \`gemini\` | \`GEMINI_API_KEY / GOOGLE_API_KEY\` |
| \`openrouter\` | \`OPENROUTER_API_KEY\` |
| \`ollama\` | \`OLLAMA_BASE_URL\` |
| \`azure-openai\` | \`AZURE_OPENAI_API_KEY + AZURE_OPENAI_BASE_URL\` |
| \`mistral\` | \`MISTRAL_API_KEY\` |
| \`deepseek\` | \`DEEPSEEK_API_KEY\` |
| \`cohere\` | \`COHERE_API_KEY\` |
| \`groq\` | \`GROQ_API_KEY\` |
| \`xai\` | \`XAI_API_KEY\` |
| \`together\` | \`TOGETHER_API_KEY\` |
| \`fireworks\` | \`FIREWORKS_API_KEY\` |
| \`perplexity\` | \`PERPLEXITY_API_KEY\` |

Quando a seleção salva está ausente, ilegível ou contém JSON inválido, o provedor padrão é OpenAI. Um ID de provedor desconhecido em JSON legível gera erro explícito, sem selecionar outro provedor. Ollama não exige chave de API; o serviço local e o modelo escolhido precisam estar disponíveis. \`OLLAMA_BASE_URL\` é opcional. A URL base do Azure é a URL completa da operação de chat, incluindo deployment e versão da API quando exigidos. A lista de modelos é um catálogo distribuído, não uma verificação de disponibilidade em tempo real.

## Referência de tools

\`?\` indica argumento opcional. Caminhos e conteúdo são strings; \`recursive\` é booleano. Os identificadores de provedor vêm do catálogo. Execute as tools pela interface de ferramentas do cliente MCP.

| Tool | Argumentos | Comportamento |
| --- | --- | --- |
| \`list_files\` | \`path?, recursive?\` | Lista arquivos (padrão: pasta atual, sem recursão) |
| \`read_file\` | \`path\` | Lê texto UTF-8 |
| \`write_file\` | \`path, content\` | Grava o arquivo inteiro; cria pastas necessárias |
| \`search_project\` | \`query, extension?\` | Busca por trecho sem distinguir maiúsculas |
| \`list_ai_providers\` | \`—\` | Consulta o catálogo de provedores |
| \`list_ai_models\` | \`provider?\` | Consulta o catálogo local de modelos |
| \`configure_ai_provider\` | \`provider, model?\` | Salva .gitpagedocs-mcp.json |
| \`ask_ai\` | \`prompt, provider?, model?, system?\` | Retorna uma resposta, sem histórico de conversa |
| \`retrieve_context\` | \`query, maxChars?\` | Retorna os trechos do projeto mais relevantes para a consulta, com caminhos e linhas; não chama provedor |
| \`ask_project\` | \`question, provider?, model?\` | Responde a uma pergunta com base nos trechos recuperados do projeto e lista as fontes |
| \`generate_documentation\` | \`path, provider?\` | Documenta um arquivo fonte |
| \`generate_api_docs\` | \`path, provider?\` | Descreve a API de um arquivo |
| \`generate_database_docs\` | \`path, provider?\` | Descreve modelos de dados de um arquivo |
| \`analyze_source_code\` | \`path, provider?\` | Analisa um arquivo fonte |
| \`generate_readme\` | \`provider?\` | Usa a árvore e package.json |
| \`generate_architecture_docs\` | \`provider?\` | Usa a árvore do repositório |
| \`analyze_repository\` | \`provider?\` | Analisa a árvore do repositório |
| \`analyze_project\` | \`provider?\` | Analisa a árvore e package.json |
| \`generate_changelog\` | \`provider?\` | Usa até 80 commits; usa a árvore se indisponíveis |
| \`generate_release_notes\` | \`provider?\` | Usa o mesmo contexto do changelog |
| \`validate_docs\` | \`provider?\` | Pede ao provedor uma revisão do Markdown coletado |
| \`update_documentation\` | \`path, instructions?, provider?\` | Gera e grava uma região gerenciada |

\`generate_*\`, \`analyze_*\`, \`ask_ai\` e \`validate_docs\` retornam texto; não salvam automaticamente. \`validate_docs\` é uma revisão feita pelo provedor, não um verificador determinístico de links. Somente \`write_file\`, \`configure_ai_provider\` e \`update_documentation\` gravam arquivos. \`update_documentation\` preserva texto fora de \`<!-- gitpagedocs:start -->\` / \`<!-- gitpagedocs:end -->\`; acrescenta uma região quando o par válido não existe. O servidor não exibe confirmação própria; configure permissões no cliente MCP.

## Referência de resources

| URI | Conteúdo |
| --- | --- |
| \`project://structure\` | Árvore do repositório |
| \`project://docs\` | Documentos Markdown coletados |
| \`project://config\` | Configuração resolvida e sourcePath |
| \`project://repository\` | Conteúdo de package.json |
| \`project://readme\` | README.md |
| \`project://ai/providers\` | Catálogo de provedores |
| \`project://ai/models\` | Catálogo de modelos por provedor |

## Exemplo de uso

1. Leia \`project://structure\` e \`project://readme\`.
2. Execute \`list_ai_providers\` e \`list_ai_models\` para escolher provedor/modelo.
3. Execute \`generate_api_docs\` com \`{"path":"src/index.ts"}\` e revise o texto retornado.
4. Salve o texto aprovado com \`write_file\`, ou use \`update_documentation\` com \`{"path":"docs/api.md","instructions":"Documente a API pública em português."}\` para uma região gerenciada.

A etapa de geração envia o conteúdo selecionado do projeto ao provedor configurado.

## Limites e diagnóstico

- Leitura de arquivos: até 512.000 bytes. Listagem: até 2.000 entradas; árvores coletadas do projeto: 400 entradas.
- Busca: até 5.000 entradas, 200 resultados e 240 caracteres por linha encontrada.
- Coleta de documentação: primeiros 40 arquivos Markdown entre até 2.000 entradas; arquivos acima de 40.000 bytes são ignorados. O contexto coletado de arquivos e Markdown é limitado a 24.000 caracteres. Isso não é um limite global do prompt: árvore/pacote, documento existente e pergunta fornecida podem acrescentar conteúdo conforme a tool escolhida.
- A listagem ignora pastas de dependências/build como \`node_modules\`, \`.git\`, \`.next\`, \`out\`, \`dist\`, \`prebuilt\`, \`.turbo\` e \`coverage\`. Não interpreta \`.gitignore\`; os demais arquivos ignorados continuam visíveis. Execute somente em projeto confiável e selecione o conteúdo que será exposto.
- Caminhos protegidos: \`read_file\`, \`search_project\` e toda ferramenta que lê conteúdo de arquivo recusam \`.git/\`, \`.env\` e \`.env.*\` (exceto \`.env.example\`, \`.env.sample\` e \`.env.template\`), \`.npmrc\`, \`.netrc\`, \`.pypirc\`, chaves privadas SSH (\`id_rsa\`, \`id_dsa\`, \`id_ecdsa\`, \`id_ed25519\`), arquivos de dados com nome de credencial (como \`credentials.json\`, \`secrets.yml\` e \`service-account.json\`) e arquivos terminados em \`.pem\`, \`.key\`, \`.p12\`, \`.pfx\`, \`.jks\` ou \`.keystore\`; o conteúdo deles nunca é devolvido nem enviado a um provedor. \`write_file\` e \`update_documentation\` recusam os mesmos caminhos e \`.github/workflows/\`. Os nomes ainda podem aparecer em uma listagem.
- As entradas são validadas antes de qualquer trabalho: IDs de provedor precisam existir no catálogo; nomes de modelo aceitam até 200 caracteres entre letras, dígitos e \`. : / @ _ -\`; caminhos aceitam até 1.024 caracteres, buscas 500, prompts 200.000 e conteúdo gravado 2.000.000.
- Uma chamada ao provedor termina com erro após 300 segundos sem resposta. Defina \`GITPAGEDOCS_AI_TIMEOUT_MS\` (milissegundos, até 3.600.000) no ambiente do servidor para modelos locais lentos.
- Recuperação: \`retrieve_context\` e \`ask_project\` leem até 1.000 arquivos de texto de no máximo 128.000 bytes, dividem-nos em trechos de cerca de 1.600 caracteres e os classificam em memória pela relevância dos termos (BM25) em relação à pergunta. Nada é indexado em disco e nenhum serviço de embeddings é chamado. Caminhos protegidos nunca são lidos. O contexto padrão é de 24.000 caracteres; \`maxChars\` aceita de 200 a 200.000.
- A partir da versão 0.0.15 dos pacotes, as ferramentas de arquivos verificam tanto os caminhos lexicais quanto os caminhos canônicos do sistema de arquivos. Leituras e listagens de diretórios rejeitam links simbólicos/junctions que apontam para fora da raiz do projeto. Gravações também validam o ancestral existente mais próximo antes de criar diretórios e rejeitam links simbólicos no destino, inclusive links para arquivos internos. A busca ignora arquivos vinculados cujo conteúdo não pode ser lido com segurança.
- Essas verificações protegem contra links já presentes quando uma solicitação é tratada; não constituem um sandbox do sistema operacional contra a substituição concorrente de caminhos por outro processo. Execute o servidor em um projeto confiável, com permissões adequadas no sistema de arquivos. O carregamento de configuração e a persistência da seleção de provedor usam caminhos separados; ler \`project://config\` pode importar configuração JavaScript/TypeScript.
- Falhas de tools incluem \`isError: true\`. Resources ausentes retornam \`Unavailable: ...\`. Consulte stderr no cliente para falhas de inicialização; stdout é reservado para JSON-RPC.
- Se as tools funcionam mas a geração falha, confira seleção do provedor, credenciais de ambiente, modelo e conectividade.
`,
    cli: `# Referência da CLI

Instale globalmente com \`npm install -g @gitpagedocs/cli\` ou rode sem instalar com \`npx @gitpagedocs/cli\`. É necessário Node.js 22.12 ou mais recente. Em um terminal, os comandos perguntam, em inglês, o que a linha de comando não informa; \`--no-interactive\`, \`--yes\` ou \`-y\` não pergunta nada.

## Comandos da CLI

| Comando | Descrição |
|---------|------------|
| \`gitpagedocs\` | Grava o site em \`gitpagedocs/\`; em um terminal pergunta os layouts, o repositório, o provedor de IA e onde publicar |
| \`gitpagedocs --layoutconfig\` | Também gera layouts/templates locais em \`gitpagelayouts/\` |
| \`gitpagedocs --home\` | Distribuição standalone (\`gitpagedocshome/\`) |
| \`gitpagedocs --push --owner X --repo Y\` | Grava o site e o workflow, faz commit e push |
| \`gitpagedocs --interactive\` / \`-i\` | Pergunta em um terminal mesmo com \`config.interactive\` desligado |
| \`gitpagedocs --no-interactive\` / \`--yes\` / \`-y\` | Nunca pergunta; usa as opções, a configuração e os padrões |
| \`gitpagedocs help [comando]\` / \`--help\` / \`-h\` | Lista todos os comandos e opções; nada é gerado. Um comando ou uma opção desconhecidos param com uma mensagem em vez de gerar |
| \`gitpagedocs setup\` | Refaz as perguntas da primeira execução: onde a configuração fica e os padrões |
| \`gitpagedocs ai\` | Configura a documentação com IA do projeto pergunta a pergunta, escreve e oferece a publicação |
| \`gitpagedocs document [repo\\|file\\|folder] [caminho]\` | Escreve a documentação com IA usando a configuração salva (também \`document:repo\`, \`document:file\`, \`document:folder\`) |
| \`gitpagedocs chat [pergunta]\` | Chat de IA com streaming no terminal (conversa em um terminal; resposta única com pergunta ou stdin) |
| \`gitpagedocs provider [id]\` / \`models [provider]\` | Lista provedores de IA / modelos do catálogo |
| \`gitpagedocs deploy\` / \`pages [actions\\|deploy]\` | Publica com GitHub Pages / apenas define que o Pages é construído pelo GitHub Actions |
| \`gitpagedocs docs\` | Atualiza as regiões gerenciadas de README/CONTRIBUTING/SECURITY |
| \`gitpagedocs password\` | Define a senha de acesso à documentação (chave pública em \`site.docsAccess\`) |
| \`gitpagedocs config\` | Altera cada configuração passo a passo; imprime a configuração onde ninguém pode responder |
| \`gitpagedocs config show\` / \`path [pasta]\` / \`keys\` / \`get <chave>\` / \`set <chave> <valor>\` / \`clear\` | Lê, move, altera ou remove o arquivo de configuração |
| \`gitpagedocs config languages\` / \`config language [nome] <on\\|off\\|path\\|add\\|remove> [arquivo]\` | Lista ou altera os idiomas do site |
| \`gitpagedocs info [tópico] [--json]\` | O que a CLI faz e como este projeto está configurado |
| \`gitpagedocs doctor\` / \`version\` / \`update\` | Diagnóstico / versão / verificação de atualização no registro |
| \`gitpagedocs mcp start\` | Inicia o servidor MCP via stdio |

## Opções da CLI

| Opção | Descrição |
|-------|-----------|
| \`--owner <owner>\` | Owner do GitHub |
| \`--repo <repo>\` | Repositório GitHub |
| \`--path <pasta>\` | Pasta do endereço em que os docs são publicados (ex: \`docs\`); sem ela, o site fica na raiz do project site |
| \`--output <pasta>\` | Pasta da documentação (padrão: \`gitpagedocs\`) |
| \`--search <true-or-false>\` | Com \`--home\`: a página inicial é a busca de repositórios (\`true\`) ou a documentação (\`false\`) |
| \`--layoutconfig\` | Gera layouts locais em \`gitpagelayouts/\` |
| \`--layouts-dir <pasta>\` | Pasta dos layouts locais (padrão: \`gitpagelayouts\`) |
| \`--push\` | Cria o workflow, faz commit da documentação e push |
| \`--provider <nome>\` / \`--model <nome>\` | Provedor de IA e modelo desta execução |
| \`--project-name <nome>\` | Entrada da configuração a usar (padrão: o nome da pasta) |
| \`--home\` | Gera \`gitpagedocshome/\` (estático + .env + Dockerfile) |

## Saída gerada

- \`gitpagedocs/config.json\` – config raiz
- \`gitpagedocs/icon.svg\` – ícone padrão
- \`gitpagedocs/langs/<idioma>.json\` – textos da interface de cada idioma
- \`gitpagedocs/docs/versions/<ver>/config.json\` – rotas por versão
- \`gitpagedocs/docs/versions/<ver>/{en,pt,es}/md/*.md\` – docs em markdown
- \`gitpagelayouts/\` – apenas com \`--layoutconfig\` (pasta configurável com \`--layouts-dir\`)

## Exemplos e limites dos comandos

\`\`\`bash
npx @gitpagedocs/cli --no-interactive --owner octocat --repo handbook
npx @gitpagedocs/cli --layoutconfig --layouts-dir assets/layouts --no-interactive
npx @gitpagedocs/cli chat "Explique este projeto" --provider ollama --model llama3
npx @gitpagedocs/cli document folder src/api --push
npx @gitpagedocs/cli pages deploy --owner octocat --repo handbook --path docs
npx @gitpagedocs/cli mcp start
\`\`\`

- \`--version\` e \`-v\` imprimem a versão, como \`version\`. As opções são aceitas antes ou depois de um comando.
- \`ai\` pergunta o provedor, o modelo, os idiomas, o que ler (pastas e arquivos do projeto, pastas do GitHub, páginas da web), a pasta do site e o que a IA deve saber; salva as respostas como a configuração do projeto e escreve a documentação. \`document\` escreve com a configuração salva; \`document repo\`, \`document file <caminho>\` e \`document folder <caminho>\` documentam um escopo em vez dos caminhos salvos.
- A chave do provedor é pedida em um prompt mascarado a cada execução, ou lida da variável de ambiente do provedor onde ninguém pode responder. Ela fica em memória só naquela execução e nunca é salva.
- \`ai\` termina oferecendo a publicação; \`document\` publica somente com \`--push\`. Publicar grava o workflow do Pages, faz o commit da pasta da documentação e envia. O repositório é o \`origin\` do clone, que precisa estar no GitHub; \`--owner\` e \`--repo\` o indicam para um clone que ainda não tem origin. Antes de gravar qualquer coisa, a publicação para quando eles indicam um repositório diferente do origin, em uma pasta dentro de outro repositório git e em um clone que não está em nenhuma branch.
- Quando a pasta já tem documentação do projeto, a execução diz o que substitui ou remove e pergunta antes; onde ninguém pode responder ela para, a menos que \`config.overwrite\` seja \`true\`. \`config.backup\` guarda uma cópia do que é substituído.
- Quando o provedor para de responder antes de a documentação ficar completa, a execução diz o que falta e pergunta se deve gravá-la assim mesmo; onde ninguém pode responder, nada é gravado. Antes disso, um pedido que falha por um motivo passageiro é enviado de novo até \`config.ai.maxRetries\` vezes.
- Escrever um site de novo deixa o que é seu: todas as configurações de \`gitpagedocs/config.json\` (inclusive a senha), os textos em \`langs/\`, o \`icon.svg\` e a pasta de layouts. Sem uma IA, a documentação que o site consegue mostrar também fica. Apague um desses arquivos para que ele seja escrito do zero. Um \`config.json\` que não pode ser lido interrompe o comando, que diz qual é o arquivo.
- Arquivos instalados, compilados ou gerados, a documentação e os layouts do projeto, arquivos com mais de 200 KB e arquivos que guardam credenciais (\`.env\`, \`.npmrc\`, \`*.pem\`, \`credentials.json\`, \`secrets.yml\`) nunca são enviados a um modelo.
- Fontes maiores que o tamanho do contexto são reduzidas aos trechos mais relevantes para a documentação. \`config.ai.contextChars\` (padrão 120.000) altera o tamanho.
- \`chat --project\` responde com base nos arquivos de texto do diretório atual, os mesmos que \`document\` lê: os trechos mais relevantes para cada pergunta são enviados com ela e as fontes são exibidas.
- \`chat\` aceita \`--provider <nome>\`, \`--model <nome>\` e \`--system <prompt>\`. Com pergunta ou stdin recebe resposta única; um terminal sem pergunta inicia uma conversa.
- \`--home\` compila \`frontend/\` a partir de um checkout do runtime e grava o export estático com arquivos auxiliares em uma pasta dentro do projeto (\`gitpagedocshome/\`, ou \`--output\`). Uma pasta com arquivos que não são de um home anterior só é substituída após confirmação, ou com \`config.overwrite\`. Instalar apenas a CLI não fornece \`frontend/\`.
- \`pages actions\` apenas configura a fonte do Pages; \`deploy\`, \`pages deploy\` e \`--push\` fazem commit e push. Uma URL impressa não significa que o build remoto terminou: acompanhe o GitHub Actions.
- \`update\` consulta o npm e imprime um comando de instalação; não atualiza a CLI silenciosamente. Com \`config.autoUpdate\`, um terminal é avisado uma vez por dia quando existe versão mais nova.

## Configuração e credenciais

As opções visuais ficam em \`gitpagedocs/config.json\`. As configurações da CLI ficam em um único arquivo, \`.gitpagedocsconfig\` (só configurações, nunca uma chave de API), guardado em \`<home>/.gitpagedocs/\` no Windows, no macOS e no Linux até que \`gitpagedocs config path <pasta>\` o mova. \`global\` guarda o ponto de partida de todos os projetos; uma entrada de \`projects\` guarda o que um projeto altera (\`provider\`, \`model\`, \`languages\`, \`paths\`, \`outputDir\`, \`contextPrompt\`, \`publishPath\`); \`config\` diz como a CLI se comporta (\`interactive\`, \`autoUpdate\`, \`versionControl\`, \`backup\`, \`overwrite\`, \`logging\`, \`documentation\`, \`ai\`). \`gitpagedocs config keys\` lista todas as chaves e \`config clear\` remove o arquivo. MCP usa \`.gitpagedocs-mcp.json\` na raiz do projeto e o ambiente do processo; consulte a página MCP.

\`gitpagedocs docs\` atualiza somente regiões delimitadas por marcadores em README.md, CONTRIBUTING.md e SECURITY.md, preservando o texto ao redor. \`password\` configura o par de chaves de acesso à documentação; controles de apresentação no cliente não tornam confidenciais arquivos de um repositório público.
`,
    navigation: `# Navegação e submenus

Em telas pequenas, os botões com ícones de tema e idioma ocupam a largura da linha do menu mobile e mantêm os ícones centralizados. Os mesmos controles continuam compactos no cabeçalho desktop.

Com o cadeado de navegação destravado, Anterior e Próximo centralizam o destino atual na barra lateral desktop ou na gaveta móvel. Abrir, destravar ou redimensionar o menu também o centraliza, dentro do limite de rolagem disponível. A rolagem manual permanece entre mudanças de página; o menu travado mantém sua posição. Essa rolagem é independente do documento.

Os ícones oficiais padrão são usados desde a primeira renderização, inclusive no carregamento, na abertura do repositório e quando a configuração está indisponível. A opção explícita \`reactIcon: false\` continua selecionando texto localizado após o carregamento das configurações. Veja [Telas estreitas e dobráveis](responsive-layout.md) para larguras de 280 a 768 pixels CSS e verificações de dobra e orientação.

O índice do documento é configurado separadamente em \`routesMd[].routeGuideTags\`. As páginas oficiais selecionam \`["h1", "h2", "h3"]\`; listas omitidas preservam os seis níveis de títulos, e \`[]\` deixa somente marcadores Markdown explícitos. Veja [Configure o guia do documento](route-guide.md) para tags seguras, filtros por ID e rótulos.

Rotas definem o conteúdo; menus definem como o leitor o encontra. Configure-os em \`gitpagedocs/docs/versions/<version>/config.json\`. Opções visuais globais ficam em \`gitpagedocs/config.json\`.

\`\`\`json
{
  "site": {
    "nestedMenusEnabled": true,
    "routeGuide": true
  }
}
\`\`\`

## Guia de introdução

A rota \`/introduction-guide\` está disponível nos builds com busca de repositórios. Seu tour de capítulos acompanha a rolagem nativa da página. A partir da versão 0.0.16 do visualizador, parar em uma transição mantém o texto legível, sem sobreposição entre capítulos adjacentes. Os efeitos de parallax, a preferência por movimento reduzido e o layout em lista para telas baixas em orientação paisagem continuam disponíveis.

Na versão 0.0.18 do visualizador, cada gesto da roda do mouse/trackpad, passo pelo teclado ou deslize vertical avança ou retorna um capítulo. A troca de capítulo e a seleção na lista lateral são imediatas, sem deixar o texto parado entre cenas. Voltar ao topo também salta imediatamente e coloca o foco na apresentação inicial. Telas baixas em orientação paisagem mantêm o layout de leitura em lista.

Um único botão de reproduzir/pausar no cabeçalho controla os efeitos do guia e o fundo animado do tema selecionado, incluindo o fundo alternativo dos temas antigos. Os efeitos começam ativos; pausar preserva o capítulo e o conteúdo atuais. A preferência do sistema operacional por movimento reduzido sempre prevalece; o controle desabilitado explica quando o sistema reduziu as animações. O título fica visível desde a primeira renderização, sem blur animado ou entrada escalonada por caractere; o parallax opcional usa deslocamentos pequenos e as aparições das seções são breves. Os controles não alteram as paletas dos temas existentes.

Expandir vídeo, áudio ou HTML preserva o arquivo selecionado e a mesma instância do player ou iframe ao abrir e fechar. O visualizador solicita tela cheia nativa quando disponível; Escape ou os controles do navegador fecham a expansão e sincronizam a URL. Se a tela cheia não estiver disponível ou for negada, o mesmo conteúdo se expande dentro da página, sem modal, com botão de fechar e Escape dentro da região expandida. Markdown e PDF mantêm o comportamento de visualização existente. Enquanto um contêiner ocupa a tela, a página sob ele não rola: o contêiner é a única coisa que rola, e seus botões ficam no fim da sua barra.

## Montar a árvore de menus

Cada entrada de \`menusHeaderMd\` tem \`id\` e objetos \`pt\`, \`en\`, \`es\` com \`title\` e \`pathClick\` opcional. Adicione \`submenus\` com novas entradas para aninhar a árvore. O objeto de um idioma também aceita \`submenus\` localizados com título/caminho. Use uma forma de maneira consistente para não listar o mesmo filho duas vezes.

Grupos sem \`pathClick\` organizam os filhos. Para o destino de uma rota Markdown, use seu caminho localizado real de \`routesMd[].path\`. Rotas source-viewer, vídeo, áudio, PDF e composições explícitas em \`pages\` registram \`page:<id>\`; uma rota Markdown simples usa o caminho do arquivo. O exemplo usa a versão \`0.0.8\`: troque esse trecho pela versão editada e crie os três arquivos chapter.

\`\`\`json
{
  "routeDefaults": {
    "routeGuide": false
  },
  "routesMd": [
    {
      "id": 101,
      "routeGuide": true,
      "path": {
        "pt": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md",
        "en": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md",
        "es": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 900,
      "pt": {
        "title": "Guia"
      },
      "en": {
        "title": "Guide"
      },
      "es": {
        "title": "Guía"
      },
      "submenus": [
        {
          "id": 901,
          "pt": {
            "title": "Capítulos"
          },
          "en": {
            "title": "Chapters"
          },
          "es": {
            "title": "Capítulos"
          },
          "submenus": [
            {
              "id": 101,
              "pt": {
                "title": "Primeiro capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md"
              },
              "en": {
                "title": "First chapter",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md"
              },
              "es": {
                "title": "Primer capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
\`\`\`

## Comportamento do aninhamento

Um pai pode ser documento e grupo ao mesmo tempo. Mantenha seu \`pathClick\` localizado junto com \`submenus\`: o título abre a página Markdown e a seta separada expande ou recolhe os filhos. O scaffold inclui visões gerais úteis para os oito grupos pais. Os ancestrais dos breadcrumbs apontam para esses documentos; o destino atual continua marcado como atual. Um grupo sem caminho ainda organiza filhos, mas não possui destino para abrir.

O trecho abaixo usa as rotas Markdown 31, 32 e 13 já presentes no scaffold. Combine-o com \`menusHeaderMd\` e preserve as definições correspondentes em \`routesMd\` e seus arquivos:

\`\`\`json
${PARENT_MENU_JSON}
\`\`\`

\`site.nestedMenusEnabled: true\` exibe menus recursivos expansíveis. Você pode acrescentar \`submenus\` em qualquer nó: não há limite fixo de profundidade na aplicação. A configuração deve ser finita e adequada à memória do navegador e à usabilidade. Com \`false\`, os destinos aparecem em uma lista plana; as páginas aninhadas não são removidas.

A árvore atende à navegação lateral, aos rótulos de busca, à expansão dos pais e à trilha de navegação. Mantenha IDs estáveis e sem ambiguidade; destinos protegidos seguem as regras de autorização da página. A mesma estrutura vale para \`menusHeaderSourceViewer\`, \`menusHeaderHtml\`, \`menusHeaderVideo\`, \`menusHeaderAudio\` e \`menusHeaderPdf\`. \`hierarchyMenu\` ordena as seções por tipo; \`hierarchyPage\` ordena os containers que compartilham o ID da página.

## Trilha de navegação: routeGuide

A trilha de navegação tem 1rem de espaçamento acima e abaixo (16 pixels CSS no tamanho padrão da fonte raiz), separando o caminho do conteúdo ao redor.

\`routeGuide\` controla os breadcrumbs. A prioridade é \`routesMd[].routeGuide\` da página, depois \`routeDefaults.routeGuide\` da versão, depois \`site.routeGuide\`, usando \`true\` como padrão final. O exemplo desliga a trilha na versão e a liga no capítulo 101. Arquivos existentes da versão \`0.0.8\` aceitam os mesmos campos.

\`routeGuideBrand\` e \`routeGuideBrandPosition\` são configurações separadas do sumário de títulos do documento; não controlam os breadcrumbs.

${DOCUMENT_LINKS_DOCS.pt}## URLs e anterior/próximo

URLs versionadas usam \`/v/<version>/\`; \`?lang=pt\` escolhe o idioma e \`?id=101\` escolhe a página. \`?name=chapter\` seleciona o slug do documento. Mantenha \`versionControl.versions[].path\` apontando para o config da versão correspondente. \`site.activeNavigation\` ativa a navegação rápida e seu atalho Ctrl+K. Os controles anterior/próximo do rodapé seguem os destinos disponíveis no menu; a navegação entre documentos no modo foco possui opção própria. Consulte Modo foco para os controles de seção e documento.

Os botões Voltar/Próximo do rodapé usam \`site.icons.documentPrevious\` (\`LuChevronLeft\`) e \`site.icons.documentNext\` (\`LuChevronRight\`) por padrão. Defina \`reactIcon: false\` em qualquer entrada para exibir seu texto traduzido; cada entrada também aceita \`tag\`, \`size\`, \`colorDark\` e \`colorLight\`. A aparência não muda a navegação: o rodapé aparece quando há mais de um destino disponível no menu, e a direção indisponível continua desabilitada nas extremidades.

O grupo de navegação fica dentro do contêiner Markdown, abaixo do documento com 8px de separação. Ele segue \`site.documentNavigation.position\` (\`left\`, \`center\` ou \`right\`) e inclui Voltar ao topo quando \`site.backToTop\` permite. Com vários blocos Markdown, o último bloco visível contém o grupo; páginas sem Markdown visível mantêm os controles após seu conteúdo. Os controles de seção e documento do modo foco continuam separados.

Teste um menu novo pela lateral, por URL direta e em cada idioma habilitado; confirme que o destino existe e é permitido para o leitor atual.
`,
    focusMode: `# Modo foco

O modo foco abre o documento Markdown atual em um diálogo de leitura. Ative-o com \`site.focusMode.enabled\`; o controle aparece apenas para uma página Markdown real. \`site.icons.focusMode\` muda a aparência em ícone/texto e não habilita ou desabilita o recurso.

O ícone padrão do modo foco é \`LuScanEye\`, um olho dentro de uma moldura que identifica a leitura focada e se distingue do ícone de expansão da tela cheia. O botão mantém seu nome acessível traduzido. Ícones personalizados existentes e controles em texto com \`reactIcon: false\` continuam disponíveis; a mudança do padrão não substitui um override explícito de \`site.icons.focusMode.tag\`.

## Configurar os controles

Mescle este fragmento em \`gitpagedocs/config.json\`:

\`\`\`json
{
  "site": {
    "focusMode": { "enabled": true },
    "focusMode": {
      "copyEnabled": true,
      "downloadEnabled": true,
      "sectionNavigationEnabled": true,
      "documentNavigationEnabled": true
    }
  }
}
\`\`\`

Cada opção tem padrão \`true\`; \`false\` oculta a ação ou o grupo de navegação correspondente. Com \`sectionNavigationEnabled: false\`, o modo foco exibe o documento inteiro sem paginação por seções. Configurações existentes sem o novo objeto \`focusMode\` mantêm os controles habilitados.

## Seções e documentos

- A navegação de seções possui quatro botões: primeira seção, seção anterior, próxima seção e última seção do documento atual.
- A navegação de documentos possui quatro botões: primeiro documento, documento anterior, próximo documento e último documento na ordem dos menus, incluindo submenus.
- \`sectionNavigationEnabled\` controla os quatro botões de seção; \`documentNavigationEnabled\` controla os quatro botões de documento. Direções indisponíveis ficam desabilitadas nas extremidades.
- Documentos sem tradução no idioma ativo, destinos sem Markdown e páginas sem permissão são ignorados.
- Trocar de documento mantém o diálogo aberto e volta à primeira seção. Contadores de seção/documento mostram a posição atual.
- \`site.activeNavigation\` controla a navegação rápida; não desabilita a navegação de documentos no modo foco.

## Copiar e baixar

Em uma página composta, o foco lê os blocos Markdown autorizados em ordem, incluindo repetições. Copiar/baixar reúne essas fontes e usa \`page-<id>.md\`; as ações individuais dos blocos mantêm os nomes originais. Consulte Blocos de conteúdo ordenados para o contrato completo.

Copiar e baixar usam o **Markdown original inteiro no idioma selecionado**, incluindo seções que não estão visíveis no momento. Não exportam o HTML renderizado nem apenas a seção atual.

O download conserva o nome-base Markdown do \`path\` localizado da rota; quando indisponível, o nome do arquivo é \`document.md\`. A área de transferência segue as permissões e regras de contexto seguro do navegador. Se a cópia falhar, use o download e confira o erro exibido.

## Teclado e leitura

O diálogo possui nome acessível, gerenciamento de foco do teclado e controle de fechar. Use Tab para percorrer controles e Escape para fechar. Controles só com ícone continuam com seus nomes traduzidos acessíveis. Fechar o diálogo retorna à documentação.

A narração é configurada separadamente em Acessibilidade. No modo foco, lê somente a seção exibida. Trocar seção, documento ou idioma, entrar ou sair do modo foco interrompe a fala anterior; a próxima leitura começa no conteúdo visível. As preferências de voz, velocidade e volume são mantidas. Com \`sectionNavigationEnabled: false\`, o documento inteiro fica visível e disponível para narração. Copiar/baixar continua incluindo a fonte original completa.
`,
    accessibility: `# Acessibilidade e narração

Os controles de acessibilidade incluem narração nativa do navegador para o documento Markdown atual. A narração usa a Web Speech API (\`speechSynthesis\`); não exige chave de API nem serviço externo de voz do GitPageDocs.

O seletor de vozes abre em um diálogo centralizado com o fundo escurecido. No desktop, o diálogo mais largo dá espaço aos nomes extensos das vozes; em telas pequenas, ajusta-se à largura disponível.

## Configuração

Mescle estas opções em \`gitpagedocs/config.json\`:

\`\`\`json
{
  "site": {
    "accessibility": {
      "enabled": true,
      "narration": {
        "enabled": true,
        "defaultRate": 1,
        "defaultVolume": 1
      }
    },
    "mediaExclusivePlayback": true
  }
}
\`\`\`

- \`site.accessibility.enabled\`: habilita a interface de acessibilidade.
- \`site.accessibility.narration.enabled\`: habilita a narração do documento.
- \`defaultRate\`: velocidade inicial de \`0.5\` a \`2\`, em passos de \`0.25\`; o padrão é \`1\`.
- \`defaultVolume\`: volume inicial de \`0\` (silencioso) a \`1\` (máximo), em passos de \`0.1\`; o padrão é \`1\`.
- Todos os controles de habilitação têm padrão \`true\`; opções ausentes usam os padrões distribuídos.

## Ler um documento em voz alta

1. Abra uma página Markdown e os controles de acessibilidade/narração.
2. Escolha voz e idioma entre os disponibilizados pelo navegador; ajuste velocidade e volume.
3. Inicie a leitura. Pause temporariamente, continue a fala pausada ou encerre a sessão.
4. Para alterar opções de leitura de forma previsível, pare, ajuste os controles e inicie novamente.

A narração começa somente após sua ação; não há reprodução automática. A seleção automática de voz acompanha o idioma do documento; escolher uma voz explicitamente utiliza o idioma dessa voz. A narração não traduz o documento.

A fala usa texto legível extraído do Markdown renderizado. Scripts, estilos, conteúdo SVG e elementos ocultos para tecnologias assistivas são excluídos. O conteúdo visível longo é lido por inteiro em blocos sucessivos. Trocar documento ou idioma, desabilitar a narração ou sair da página cancela a fala anterior.

No modo foco, a narração usa somente a seção exibida. Trocar seção ou documento, entrar ou sair do modo foco interrompe a leitura anterior. Inicie novamente para ler o conteúdo que passou a estar visível. Com \`site.focusMode.sectionNavigationEnabled: false\`, o documento inteiro fica visível e pode ser narrado. Essas transições preservam a voz, a velocidade e o volume selecionados.

A visualização comum e o modo foco compartilham preferências de voz, velocidade e volume enquanto a página permanece montada. As preferências não são salvas entre recarregamentos. Valores não numéricos de velocidade ou volume usam \`1\`; valores numéricos fora das faixas suportadas são limitados ao extremo mais próximo.

## Um áudio por vez

Com \`site.mediaExclusivePlayback: true\` (padrão), iniciar ou continuar a narração pausa rádio, faixas de áudio e vídeos de rota. Iniciar essas mídias encerra a narração. Vídeos sem som ficam fora dessa regra. Use \`false\` quando a reprodução simultânea for intencional.

Essa configuração é compartilhada com a reprodução de mídia existente; não há uma segunda flag de exclusividade para narração. A página continua legível quando a narração está desabilitada.

## Disponibilidade de navegador e vozes

O suporte a fala e as vozes dependem do navegador, do sistema operacional e das vozes instaladas ou fornecidas remotamente. A lista pode chegar depois de a página carregar. Navegadores e dispositivos diferentes podem oferecer idiomas diferentes.

Ausência de suporte e erros de reprodução são informados na interface. Verifique se há uma voz disponível, se o áudio do sistema está ativo e se houve interação do usuário com a página. Lista de vozes vazia não significa falha ao carregar o documento.

Não presuma que toda voz funciona offline: as vozes podem ser locais ou remotas. O recurso fala texto; não grava o microfone. A narração complementa a navegação por teclado e leitores de tela, sem substituí-los.

Consulte a [referência da Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) para o comportamento do navegador.
`,
    faq: `# FAQ

## Por que repositórios remotos não abrem localmente?

Verifique:

- \`GITPAGEDOCS_REPOSITORY_SEARCH=true\` no \`.env\`
- repositório alvo contem \`gitpagedocs/config.json\`
- paths markdown do repositório batem com seu config de rotas

## Por que rota de versão mostra conteúdo errado?

Verifique:

- \`versionControl.versions[*].path\` em \`gitpagedocs/config.json\`
- config da versão possui \`routes\` e \`menusHeader\` válidos
- markdown existe para cada idioma

## Por que tema não aplica corretamente?

Verifique:

- \`gitpagelayouts/config.json\` referência templates válidos
- ids de template são únicos
- tema selecionado existe no mapa de temas carregados

## Por que GitHub Pages pode se comportar diferente do local?

Porque o build de GitHub Pages habilita página inicial de busca e comportamento específico de exportação.

## Por que o ícone ainda mostra texto?

Defina \`site.icons.<controle>.reactIcon\` como booleano \`true\`, com o nome exato exportado por React Icons em \`tag\`. languageSelector, themeSelector, versionSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious e documentNext usam ícones por padrão; altere qualquer entrada para \`false\` para exibir texto. Campos planos \`Icon*ReactIcones\` de versões anteriores não são mais lidos. Confira se o próprio recurso está desabilitado por opções como \`hideThemeSelector\`, \`focusMode\` ou as ações PDF.

## Por que filhos de menus ou breadcrumbs aparecem diferentes?

\`nestedMenusEnabled: false\` achata os destinos intencionalmente. Confira \`submenus\`, objetos de idioma e \`pathClick\`; confirme que as páginas existem e são acessíveis. Breadcrumbs usam \`routeGuide\`, com prioridade rota > versão > site. \`routeGuideBrand\` controla o sumário de títulos.

## Por que a narração fica muda ou é interrompida?

Confira suporte do navegador, voz disponível, idioma, volume e saída de áudio. Vozes podem carregar depois ou exigir serviço remoto. Com \`mediaExclusivePlayback: true\`, outra fonte de áudio/vídeo encerra a narração por definição. Trocar de documento cancela a fala antiga. Consulte Acessibilidade.

## Por que o MCP fica aguardando ou uma tool falha?

\`mcp start\` aguarda um cliente MCP por stdio; não é um prompt de chat de terminal. Confira o cwd e use a entrada da CLI publicada ou \`mcp/src/bin.ts\`. Tools de arquivos/catálogo não precisam de provedor; geração exige credenciais no ambiente do processo MCP. \`.gitpagedocsconfig\` e \`.env\` não são carregados automaticamente; inspecione \`isError\` e o stderr do cliente.

## Por que a regeneração mudou minhas páginas?

Uma geração substitui as páginas e as rotas das versões que escreve; ela diz quais são e pergunta antes quando não são as que vêm com a CLI. As configurações de \`config.json\`, os textos em \`langs/\`, o ícone e os layouts ficam como estão. Com \`config.backup\`, as páginas substituídas ficam em \`<home>/.gitpagedocs/backups/<projeto>/\`. Revise o Git e mantenha conteúdo específico nas fontes escolhidas. Neste repositório, edite \`cli/content/docs-{en,pt,es}.mjs\` e metadados de rotas antes de regenerar; não use as cópias geradas como única fonte.
`,
  };
