# Configuração

A configuração de runtime fica em `gitpagedocs/config.json`. Os textos da UI ficam ao lado, um arquivo por idioma.

## Uma configuração em vários arquivos (`extends`)

Qualquer arquivo de configuração pode indicar outros arquivos em `extends`, para que um arquivo grande vire vários pequenos: `gitpagedocs/config.json`, o `config.json` de uma versão, um arquivo de idioma em `langs/`, `gitpagelayouts/config.json` e o arquivo de configuração de um contêiner, aquele que o `path` de um item de `routesHome`, `routesLinks`, `routesDownloads`, `routesCode` ou `routesMmd` indica.

```json
{
  "extends": ["config/site.json", "config/links.xml", "config/names.txt", "config/versions.ts"],
  "site": { "docsVersion": "1.0.0" }
}
```

```txt
# config/names.txt
site.name = Meu projeto
site.headerName = Documentação do meu projeto
```

```xml
<!-- config/links.xml -->
<config>
  <site>
    <projectLink>https://github.com/me/project</projectLink>
  </site>
</config>
```

- `extends` recebe um caminho ou uma lista de caminhos, relativos ao arquivo que os indica. Um arquivo indicado pode indicar outros, até 4 níveis e 128 arquivos.
- Formatos: `.json`, `.xml`, `.js`, `.mjs`, `.ts`, `.txt` e `.ini`. Um `.ini` é um `.txt` com seções: as chaves depois de `[site.footer]` ficam dentro de `site.footer`, e `[]` volta ao topo. Arquivos de script são lidos como dados (`export default { ... }`) e nunca executados. Um `.txt` tem um `caminho.da.chave = valor` por linha; `#` e `;` começam um comentário. No XML o elemento raiz pode ter qualquer nome, um elemento só com texto é um valor, e uma lista é uma sequência de `<item>`.
- Todo arquivo de configuração aceita esses formatos, não só as partes: o arquivo principal (`gitpagedocs/config.json`, `.js`, `.ts`, `.xml`, `.txt` ou `.ini`, procurado nessa ordem), a configuração de uma versão, o pacote de um idioma, o índice de layouts e os seus templates. Para um arquivo que a configuração nomeia pelo caminho, a extensão do caminho diz o formato. As chaves são as mesmas, em camelCase, em todos os formatos.
- Um arquivo de idioma também pode indicar outro idioma pelo código, para partir dos textos dele e escrever só os que mudam: `{ "extends": "en", "langmenu": { "backToTop": "Top" } }`. Esse idioma é lido do arquivo que `site.languages` dá a ele, ou de `langs/<idioma>.json`, em qualquer formato, mesmo quando está desligado ou não está registrado. Um código e um caminho podem ficar na mesma lista, e um idioma pode estender um que estende outro.
- O arquivo de configuração de um contêiner é unido do mesmo jeito, e o guia dele o mostra em vários arquivos. Um arquivo `.xml` de um contêiner, a configuração ou um que ela indica, é escrito com os elementos daquele contêiner e indica cada arquivo em um elemento `<extends>`; um diagrama não tem XML próprio, então um `.xml` que ele indica segue a regra acima. Um caminho escrito dentro de um arquivo unido, como o `file` de um download, começa na pasta da configuração que a rota indica.
- Os arquivos são unidos na ordem em que são indicados: objetos são unidos chave a chave, listas são colocadas uma depois da outra, e para qualquer outro valor vence o arquivo que vem depois. As chaves do arquivo que tem `extends` são aplicadas por último.
- O arquivo precisa estar dentro da pasta da configuração que o indica: sem `..`, sem caminho absoluto e sem endereço da web.
- Quando um arquivo falta, não pode ser lido ou leva de volta a si mesmo, o site mostra uma página que diz qual é o arquivo, em vez de renderizar metade da documentação; o build do seu próprio site para com a mesma mensagem. Um arquivo de idioma com esse problema é ignorado, layouts com problema dão lugar aos oficiais, e um contêiner mostra a mensagem no lugar do conteúdo.
- Um arquivo sem `extends` é lido exatamente como antes.

## Idiomas (`site.languages` + `langs/`)

- `site.languages` em `gitpagedocs/config.json` liga (`true`) ou desliga (`false`) cada idioma, na ordem do menu: `{ "languages": { "en": true, "pt": true, "es": false } }`. Um idioma em `false` some do seletor de idiomas e seus textos não são carregados, mesmo que os docs existam.
- `gitpagedocs/langs/<lang>.json` guarda os textos daquele idioma: `langmenu` (cabeçalho, busca, visualizador de código, player de áudio, chat de IA e acesso aos docs) e `translations` (`notFound`, `navigation`, `footer`).
- Para adicionar um idioma, crie `langs/<lang>.json` e inclua `"<lang>": true` em `site.languages`.
- Um idioma pode partir de outro em vez de repetir todos os textos: `langs/pt-BR.json` com `{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }` tem todos os textos de `pt` e troca os que escreve. As regras estão na seção acima.
- Arquivos `config.json` antigos que ainda trazem `site.langmenu` / `translations` inline continuam funcionando; quando os dois existem, os arquivos de `langs/` prevalecem e qualquer chave ausente é preenchida a partir da versão atual.

## Seção `site`

Principais chaves:

- `name`: título do projeto no UI
- `defaultLanguage`: idioma padrão
- `hideThemeSelector`: oculta o seletor e fixa a família do tema; a troca claro/escuro continua disponível quando suportada
- `defaultTheme`: id do tema inicial
- `defaultThemeMode`: modo inicial (`light` ou `dark`)
- `ProjectLink`: URL de repositório para acoes no cabeçalho
- `docsVersion`: versão inicial selecionada
- `activeNavigation`: habilita a navegação rápida e o atalho Ctrl+K
- `focusMode.enabled`: habilita modo foco/leitura
- `icons`: ícones do cabeçalho. `icons.defaults` guarda o que todos compartilham (`reactIcon`, `colorDark`, `colorLight`, `size`, `imgDark`, `imgLight`, `imgWidth`, `imgHeight`) e cada ícone define seu `tag` e o que muda (`null` remove um campo). As chaves planas abaixo continuam valendo e vencem quando as duas formas existem.
- `IconImageMenuHeaderImgWidth`, `IconImageMenuHeaderImgHeight`: tamanho do ícone principal
- `IconImageMenuHeaderLightImg`, `IconImageMenuHeaderDarkImg`: ícone principal (light/dark)
- `IconProjectLinkImgWidth`, `IconProjectLinkImgHeight`: tamanho do ícone link do projeto
- `IconProjectLinkLightImg`, `IconProjectLinkDarkImg`: ícone link do projeto
- `IconVersionLinksImgWidth`, `IconVersionLinksImgHeight`: tamanho do ícone links de versão
- `IconVersionLinksLightImg`, `IconVersionLinksDarkImg`: ícone links de versão
- `IconInfoHeaderMenuImgWidth`, `IconInfoHeaderMenuImgHeight`: tamanho do ícone info
- `IconInfoHeaderMenuLightImg`, `IconInfoHeaderMenuDarkImg`: ícone info
- `IconPreviewProjectLinkImgWidth`, `IconPreviewProjectLinkImgHeight`: tamanho do ícone preview
- `IconPreviewProjectLinkLightImg`, `IconPreviewProjectLinkDarkImg`: ícone preview
- `layoutsConfigPath`: fallback remoto para layouts
- `rendering`: URL canonica publicada

## Posição da navegação de documentos

Configure o grupo de botões do rodapé em `gitpagedocs/config.json`:

```json
{ "site": { "documentNavigation": { "position": "center" } } }
```

`position` aceita `left`, `center` ou `right`; o padrão é `center` (centro). Valores ausentes ou inválidos usam esse padrão. Anterior, Próximo e Voltar ao topo permanecem juntos nessa ordem, com o mesmo alinhamento no desktop e no celular. Essa opção posiciona o grupo; `site.backToTop` continua determinando quando a seta aparece. Ela não reposiciona a seta do guia de introdução.

Desde a 0.0.29, o grupo fica dentro do contêiner Markdown, após seu conteúdo, com 8px de separação no fluxo normal para não cobrir texto, tabelas ou código. Os botões com ícones seguem o padrão de copiar/baixar: 36 × 36 pixels CSS no desktop e 44 × 44 em telas de toque e em telas de até 640px de largura, com 6px entre botões; rótulos de texto podem expandir os botões. Em páginas com vários blocos Markdown, o grupo fica no último bloco Markdown visível. Sem Markdown visível, os controles permanecem após o conteúdo da página, em vez de desaparecerem.

## Voltar ao topo em páginas longas

A seta de voltar ao topo nas páginas de documentação e em `/introduction-guide` é controlada por `site.backToTop` em `gitpagedocs/config.json`:

```json
{ "site": { "backToTop": { "enabled": true, "minPageHeightViewports": 3 } } }
```

Por padrão, a seta fica habilitada somente em uma página com rolagem cuja altura total seja pelo menos três vezes a altura da área visível do navegador. Use `enabled: false` para ocultá-la. `minPageHeightViewports` aceita um número finito maior que `1`; valores ausentes ou inválidos usam `3`. Por exemplo, `4` exige uma página com pelo menos quatro alturas da área visível. O limiar mede a altura total da página, não a distância já percorrida. A mesma configuração controla as páginas de documentação e o guia de introdução.

## Voltar ao topo no fim de um container

Uma página longa também pode oferecer a volta ao topo no fim de um container: ao lado da paginação desse container, quando ele tem uma, ou sozinho no mesmo lugar. Esse botão é independente da seta da página de `site.backToTop` e vem desligado por padrão. `site.containerBackToTop` em `gitpagedocs/config.json` guarda as opções dele para todos os containers:

```json
{
  "site": {
    "containerBackToTop": {
      "enabled": false,
      "minPageHeightViewports": 3,
      "alignment": "right",
      "display": "icon",
      "icon": "FiArrowUp",
      "iconSize": "20px"
    }
  }
}
```

Use `enabled: true` ali para oferecer o botão em todos os containers, ou deixe desligado e ligue só onde a página precisa, com `backToTop` na rota daquele container. Toda coleção de rotas aceita essa opção: `routesMd`, `routesSourceViewer`, `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesMmd`, `routesCode`, `routesDownloads`, `routesHome`, `routesLinks`, `routes`. Esta rota de PDF liga o botão e o mostra como texto:

```json
{
  "id": 55,
  "pdf": {
    "pathPdf": {
      "en": "gitpagedocs/docs/versions/<version>/en/pdfs/reference.pdf"
    }
  },
  "backToTop": {
    "enabled": true,
    "display": "text"
  }
}
```

| Opção | Valores e comportamento |
| --- | --- |
| `enabled` | `true` ou `false`; padrão `false`. |
| `minPageHeightViewports` | Quantas telas de altura a página precisa ter para o botão aparecer: um número finito maior que `1`; padrão `3`. Mede a página inteira, não a distância já rolada. |
| `alignment` | `left`, `center` ou `right`; padrão `right`. Vale quando o botão está sozinho; ao lado de uma paginação, os dois seguem o alinhamento dela. |
| `display` | `icon` ou `text`; padrão `icon`. O texto e o nome acessível são a entrada `backToTop` de `langmenu` no arquivo do idioma. |
| `icon` / `iconSize` | Uma tag do React Icons e um tamanho CSS; padrões `FiArrowUp` e `20px`. A cor acompanha o tema ativo. |

Uma opção da rota tem prioridade sobre a mesma opção do site, uma opção por vez. Uma opção ausente, ou escrita com um valor que não é aceito, usa a seguinte, até os padrões acima. Para ligar o botão em todas as rotas de uma versão de uma vez, escreva `backToTop` dentro de `routeDefaults` na configuração daquela versão. Uma rota que escreve o próprio `backToTop` usa esse no lugar de todo o de `routeDefaults`, então repete nele o que quer manter.

O botão volta ao topo da página e leva o foco do teclado para lá, sem animação para quem pediu movimento reduzido. Em um container paginado ele fecha a linha dos controles da paginação, em telas largas e estreitas, e só ocupa uma linha própria quando um controle mostrado como texto é largo demais para deixar espaço. As opções da rota dona do container valem para todos os arquivos que ele mostra. Quando a paginação fica só acima do conteúdo (`placement: "top"`), o botão mantém o lugar dele no fim. Um container em tela cheia não mostra o botão, pois ali não é a página que rola.

As chaves são as mesmas em todos os formatos de configuração (`.json`, `.js`, `.ts`, `.xml`, `.txt` e `.ini`). Em um arquivo `.ini`:

```ini
[site.containerBackToTop]
enabled = true
minPageHeightViewports = 4
alignment = center
display = text
```

O exemplo de containers paginados (página 50) liga o botão no container de PDF.

## Controles de idioma, tema, foco, navegação rápida, PDF e documentos

Em `gitpagedocs/config.json`, estas entradas de `site.icons` configuram idioma, tema, versão, foco, navegação Ctrl+K, ações PDF e navegação no rodapé dos documentos. Os nove controles usam React Icons por padrão:

```json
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
```

Cada controle é independente: `reactIcon: true` mostra o ícone (padrão); `false` exibe texto. Personalize `tag`, `size`, `colorDark` e `colorLight` por controle; `currentColor` acompanha o tema ativo. Controles com ícone mantêm seus nomes acessíveis, e seletores mantêm os menus. O atalho Ctrl+K continua disponível. `site.focusMode.enabled` ainda habilita o modo foco; `site.icons.focusMode` só altera a aparência do botão. `site.icons.pdfDownload` e `site.icons.pdfOpenInNewTab` selecionam texto ou ícone de forma independente; as opções correspondentes em `site.pdf` e no `pdf` da rota controlam a disponibilidade de cada ação.

Configs compactos podem mover valores comuns para `site.icons.defaults`; campos omitidos herdam esses defaults. Defina `reactIcon: false` em uma entrada específica para substituir o ícone padrão por texto.

## Seção `versionControl`

`site.icons.versionSelector` usa `LuGitBranch` por padrão. Defina `reactIcon: false` para mostrar o texto da versão selecionada; `true` mostra o ícone. Personalize os mesmos campos `tag`, `size`, `colorDark` e `colorLight`. O seletor aparece somente quando há mais de uma versão de documentação, preserva o nome acessível localizado do seletor e mostra a versão selecionada no tooltip.

`versionControl.versions` define:

- `id`: identificador da versão
- `path`: caminho do config da versão
- links opcionais (`ProjectLink`, `branch`, `release`, `commit`)
- metadados opcionais do source viewer (`source-viewer`, `sourceViewerPath`)

### Links nomeados do repositório

Cada entrada de versão pode definir `branch`, `release` e `commit` como listas de `{ "name": "Nome exibido", "url": "https://..." }`. Adicione quantos links forem necessários em cada categoria. `name` é o texto exibido, incluindo caracteres Unicode e acentos, e a ordem configurada é preservada. `ProjectLink` continua sendo uma única URL do repositório.

Mescle a entrada histórica `0.0.16` abaixo em `versionControl.versions`, no arquivo `gitpagedocs/config.json`; preserve as outras versões e campos. As URLs de releases e commits correspondem ao histórico publicado do projeto. `develop` é apenas um exemplo: substitua `YOUR_OWNER`/`YOUR_REPOSITORY` e crie ou escolha essa branch no seu repositório antes de usar sua URL.

```json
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
```

Uma lista vazia oculta a categoria. Strings antigas com uma única URL continuam funcionando, como `"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"`; elas usam o rótulo traduzido da categoria. Entradas nomeadas mantêm o rótulo do autor quando o idioma da interface muda. Espaços nas extremidades são removidos; nomes/URLs vazios e entradas malformadas são ignorados. Links exatamente duplicados na mesma categoria aparecem uma vez, preservando a primeira ocorrência.

Use URLs HTTP(S), preferencialmente absolutas para repositórios externos. Links relativos seguros continuam aceitos e são resolvidos a partir da URL atual da página do visualizador, não da raiz do repositório Git. Esquemas não permitidos, como `javascript:` e `data:`, são omitidos. A validação do link não verifica se a branch, release ou commit existe; mantenha os destinos atualizados.

O botão de links da versão abre um diálogo responsivo para a versão ativa da documentação, agrupado em Branch, Release e Commit. Grupos vazios são omitidos; quando os três estão vazios, o botão de links não aparece. Listas longas rolam dentro do diálogo, e cores, bordas e superfícies acompanham o tema selecionado. Use Tab/Shift+Tab e Enter para navegar pelos links, ou Escape/o botão de fechar para sair. Os links são âncoras nativas que abrem outra aba com `noopener noreferrer`; eles não alteram a versão selecionada da documentação. Configure o ícone ou imagem do botão (reactIcon: false usa uma imagem configurada; sem imagem, mantém o ícone) em `site.icons.versionLinks`, com os mesmos campos de aparência dos outros controles do cabeçalho.

## Navegação e rotas

- `routes`: caminhos markdown por idioma (legado)
- `menusHeader`: menu hierarquico
- `translations`: labels de UI para not-found e navegação

## Autorização (config de versão)

- `auth`: configurações globais de autorização para a versão
- `auth.accessKeys`: mapa de chaves usado por `authorization.accessKeyId`
- `auth.rolesStorageKey`: chave de localStorage para bootstrap de papeis
- `auth.providers`: adaptadores de provedor (`authjs`, `clerk`, `firebase`, `jwt`)

## Tipos de conteúdo (config de versão)

Configs de versão suportam múltiplos tipos:

- `routesMd`: Rotas markdown com `title`, `description` (centralizados via `titlePosition`, `descriptionPosition`)
- `routesSourceViewer`: Containers de código fonte com `sourceViewer: true` e `sourceViewerPath`
- `routesHtml`: Caminhos de páginas HTML por idioma
- `routesVideo`: Config de vídeo com `video.videoType` (youtube, vimeo, mp4, etc.) e `video.pathVideo`
- `routesAudio`: Config de áudio com `audio.audioType` (youtube, mp3, etc.) e `audio.pathAudio`
- `routesPdf`: PDF com `pdf.pathPdf` por idioma; consulte Documentos PDF.
- `authorization` (md/html/vídeo): guarda de acesso por chave, papeis e autenticação externa
- `menusHeaderMd`, `menusHeaderSourceViewer`, `menusHeaderHtml`, `menusHeaderVideo`, `menusHeaderAudio`, `menusHeaderPdf`: menus por tipo
- `hierarchyPage`: ordem dos containers na página `{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }`
- `hierarchyMenu`: ordem das seções do menu `{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }`

Cada rota pode incluir `title`, `description` (por idioma), `titleCss`, `titlePosition: "center"`, `descriptionPosition: "center"`, `titleIsVisible`, `descriptionIsVisible`.

Configurações que todas as rotas compartilham ficam uma única vez em `routeDefaults`, no topo do config da versão; cada rota guarda só os próprios valores, e um valor escrito na rota vence o `routeDefaults`.

## Variáveis por rota (blockLink, container, url, browseAll)

Opções por rota em `routesMd`, `routesHtml` e `routesVideo`:

- **`blockLink`** (padrão: true) – Para HTML: se true, links abrem em nova aba (`target="_blank"`); se false, no próprio contexto.
- **`container`** – `"full"` = altura automática; numero (ex: `500`) = altura fixa em px com overflow auto. Aplica-se a md, html e vídeo.
- **`url`** – Apenas em `routesHtml`: `Record<LanguageCode, string>` com URLs externas. Quando definido, o iframe usa `src={url}` em vez de HTML local via `srcDoc`. Rotas com `url` não geram arquivos HTML locais.
- **`browseAll`** (padrão: false) – Se true, o container mostra botões Anterior/Próximo para navegar entre todos os itens daquele tipo.

## Tipos de conteúdo: path vs url (HTML)

- **Markdown (`routesMd`)**: usa `path` apontando para arquivos `.md` locais.
- **HTML (`routesHtml`)**: usa `path` para arquivos HTML locais (sem extensão .html no config) ou `url` para URLs externas. Com `url`, o iframe carrega a página externa; nenhum arquivo local é gerado. A página aparece inteira e funciona como fora da documentação (scripts, formulários, diálogos e downloads), o que serve para um console de API como o Swagger rodando no seu próprio servidor. Só endereços `http` e `https` são renderizados. Quem decide se a página pode ser incorporada é o site dela: um que envia `X-Frame-Options` ou uma política `frame-ancestors` (o GitHub envia) fica em branco, por isso um link abaixo do quadro sempre abre a página em nova aba. O quadro tem a altura da tela, a menos que a rota defina `container`. Aberta sozinha (`only=html`), uma página HTML, embutida ou de outro endereço, ocupa a tela inteira, qualquer que seja o `container`, sem o cartão e o link em volta. O HTML da documentação do próprio site roda junto com o site; um site publicado que lê o próprio repositório pelo endereço dele (`/OWNER/REPOSITORY`) trata esse HTML da mesma forma, porque o build registra o repositório e o commit a partir dos quais o site foi gerado, e o site lê esse repositório nesse commit. Na barra de ferramentas do dispositivo (device toolbar) das versões recentes do Chrome (a 159 faz isso, a 148 não), uma página no quadro que roda separada da documentação (uma página de outro site, ou o HTML de um repositório que o site apenas visita) aparece menor que o quadro quando a proporção de pixels escolhida na barra é maior que a da tela, porque a barra dá a essa página uma área reduzida na mesma proporção. É um efeito da barra, não da página: com a proporção de pixels da tela (1 em uma tela a 100%), o quadro é preenchido.

```json
{
  "routesHtml": [
    { "id": 94, "url": { "en": "https://api.example.com/swagger/", "pt": "https://api.example.com/swagger/" }, "fullscreenEnabled": true }
  ]
}
```

- **Vídeo (`routesVideo`)**: usa `video.pathVideo` e `video.videoType` (youtube, vimeo, mp4, etc.).

## Variáveis de ambiente

- `GITPAGEDOCS_REPOSITORY_SEARCH`: `true` faz da página inicial a busca de repositórios e `false` a documentação; sem a variável, um build do GitHub Pages busca repositórios e qualquer outro abre a documentação
- `GITHUB_ACTIONS`: ativa comportamento específico de GitHub Pages

## Comportamento do site e padrões

| Chave | Padrão / finalidade |
| --- | --- |
| `activeNavigation` | true; navegação rápida e atalho Ctrl+K |
| `focusMode` | Habilitação geral (true) e controles independentes de cópia, download, seção e documento; consulte Modo foco |
| `pdf` | Habilitação geral, prévia, download e nova aba; todos true |
| `containerPagination` | Ativo; abaixo/à direita, quatro ícones e contador; consulte Containers paginados |
| `containerBackToTop` | Desligado; um botão no fim de um container que volta ao topo de uma página longa; consulte Voltar ao topo no fim de um container |
| `markdownMarkers` | Ativo; cores do tema para alvos realçados e links no índice; consulte Marcadores de Markdown |
| `nestedMenusEnabled` | true; árvore recursiva, ou destinos em lista plana quando false |
| `RouteGuide` | true; breadcrumbs, com sobrescrita por padrão da versão e rota Markdown |
| `accessibility` | Habilitado por padrão; opções de narração na página Acessibilidade |
| `hideThemeSelector` | false; true fixa a família de defaultTheme e oculta seu seletor, mantendo os modos claro/escuro suportados |
| `footerEnabled` | true; exibe o rodapé |
| `footerLinkName / footerLinkUrl` | Texto e destino do link do rodapé |
| `footerDateMode / footerDateCustom` | browser, year ou custom; custom usa o texto configurado |
| `headerName / iconPath` | Marca do cabeçalho e caminho do ícone do site |
| `audioPlayerEnabled` | true; controles de áudio de fundo |
| `audioAutoPlayOnLoad` | false; autoplay depende da política do navegador |
| `audioLoopEnabled / audioSequentialPlayback` | false; repetir faixa / avançar faixas nativas |
| `audioAllowUserChoice` | Permite escolher faixa quando a playlist tem várias entradas |
| `audioTracks` | Objetos com url, type e title por idioma |
| `audioPopoverHideSource / audioPopoverShowMinutes` | false / true; origem e duração de faixas nativas |
| `audioPopoverSourceCustomLabel` | Texto opcional da origem por idioma |
| `mediaExclusivePlayback` | true; um áudio entre narração, rádio, faixas e vídeo |
| `aiChatEnabled / aiChatAutoLockSeconds` | true / 10; exibe chat e bloqueia por inatividade (0 desativa temporizador) |
| `aiChatEraseOnLock` | true; o tempo sem uso apaga as conversas, as chaves e a senha; o cadeado só bloqueia |
| `aiChatServer` | Servidor do site que responde o chat: url, model, tokenEndpoint, tokenStorageKey e loginUrl |
| `docsAccess` | enabled e publicKey configuram o bloqueio da documentação; arquivos públicos continuam públicos |
| `routeGuideBrandPositionDefault / routeGuideBrandContainerTopDefault` | center / false; posição do sumário de títulos, separado dos breadcrumbs |
| `routeGuideBrandAlignmentDefault` | Não definido; `left`, `center` ou `right` alinha as entradas de todo sumário de títulos em qualquer largura de tela. Sem ele, ficam centralizadas quando a posição é `center` e em telas de até 1024 pixels CSS de largura, e à esquerda nos demais casos |
| `tocScrollMaxHeightDesktop` | min(65vh, 400px); limite configurado de rolagem do sumário. Desde a 0.0.25, guias laterais em telas com mais de 1024 pixels CSS usam a altura disponível da janela; os demais layouts mantêm suas regras anteriores |
| `tocScrollMaxHeightMobile` | min(45vh, 280px); limite de rolagem do sumário móvel, sem alteração pela regra do guia lateral desktop |

## Adicionar versão ou documento

Crie a pasta da versão com seu config e registre-a em `versionControl.versions` com `id` e `path`. Adicione uma entrada `routesMd` com ID único e caminhos por idioma; acrescente destinos correspondentes no menu. Use `routeDefaults` para valores compartilhados pelas rotas; campos explícitos da rota prevalecem. Consulte Navegação para submenus e sobrescritas de `RouteGuide`.

Opções visuais são configuração pública. Nunca coloque credenciais de provedor ou chaves privadas no JSON do site. Os exemplos de Rotas autorizadas demonstram controles no cliente, não proteção de arquivos para download no servidor.

A entrada `QuickNavigation` controla a aparência em ícone/texto do botão Ctrl+K. O atalho de teclado e o painel de busca permanecem disponíveis.

> Versão: 0.0.23
