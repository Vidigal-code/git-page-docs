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
- `headerControls`: tira qualquer controle do cabeçalho, cada um pelo seu nome, mantendo o que ele faz
- `defaultTheme`: id do tema inicial
- `defaultThemeMode`: modo inicial (`light` ou `dark`)
- `projectLink`: URL de repositório para ações no cabeçalho
- `docsVersion`: versão inicial selecionada
- `activeNavigation`: habilita a navegação rápida e o atalho Ctrl+K
- `focusMode.enabled`: habilita modo foco/leitura
- `icons`: ícones do cabeçalho. `icons.defaults` guarda o que todos compartilham (`reactIcon`, `colorDark`, `colorLight`, `size`, `imgDark`, `imgLight`, `imgWidth`, `imgHeight`) e cada ícone define seu `tag` e o que muda (`null` remove um campo). As chaves planas de versões anteriores (`IconNavMenuOpenReactIconesTag`, …) não são mais lidas.
- `layoutsConfigPath`: fallback remoto para layouts
- `rendering`: URL canônica publicada

## Posição da navegação de documentos

Configure o grupo de botões do rodapé em `gitpagedocs/config.json`:

```json
{ "site": { "documentNavigation": { "enabled": true, "position": "center", "display": "icon" } } }
```

`position` aceita `left`, `center` ou `right`; o padrão é `center` (centro). Valores ausentes ou inválidos usam esse padrão. Anterior, Próximo e Voltar ao topo permanecem juntos nessa ordem, com o mesmo alinhamento no desktop e no celular. Essa opção posiciona o grupo; `site.backToTop` continua determinando quando a seta aparece. Ela não reposiciona a seta do guia de introdução.

`enabled: false` tira Anterior e Próximo, e Voltar ao topo mantém o lugar. `display` desenha os dois como ícone (`icon`, o padrão) ou como texto (`text`); os ícones são `site.icons.documentPrevious` e `site.icons.documentNext`, e o texto é o do idioma. `mode` escolhe por quais documentos eles passam; veja Containers paginados.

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
- links opcionais (`projectLink`, `branch`, `release`, `commit`)
- metadados opcionais do source viewer (`sourceViewer`, `sourceViewerPath`)

### Links nomeados do repositório

Cada entrada de versão pode definir `branch`, `release` e `commit` como listas de `{ "name": "Nome exibido", "url": "https://..." }`. Adicione quantos links forem necessários em cada categoria. `name` é o texto exibido, incluindo caracteres Unicode e acentos, e a ordem configurada é preservada. `projectLink` continua sendo uma única URL do repositório.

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
- **`container`** – `"full"` = altura automática; numero (ex: `500`) = altura fixa em px com overflow auto. Aplica-se aos containers Markdown e HTML.
- **`url`** – Apenas em `routesHtml`: `Record<LanguageCode, string>` com URLs externas. Quando definido, o iframe usa `src={url}` em vez de HTML local via `srcDoc`. Rotas com `url` não geram arquivos HTML locais.
- **`browseAll`** (padrão: false) – Se true, o container mostra botões Anterior/Próximo para navegar entre todos os itens daquele tipo.

Opções dos containers lista cada opção de uma rota com os containers que a aceitam, e os botões e as ações que um container tem.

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
| `containerMode` | `allowedModes` lista os estilos que o site permite: `classic`, os cartões do tema, e `modern`, uma página plana cujo visual inteiro é configurado em `modern`; veja Estilo Modern dos containers abaixo. Um site que permite os dois começa em `defaultMode` (`classic` por padrão) e, com `enabled: true`, o leitor escolhe pelo controle de estilo ou por `?containerMode=modern` e `?containerMode=classic`; use `enabled: false` para fixar o padrão. Um site que permite um só estilo, `["classic"]` ou `["modern"]`, é sempre desenhado nele: nenhum controle de estilo é mostrado e o endereço não muda nada. Personalize `site.icons.containerModeSelector` e as chaves de idioma `containerModeSelector`, `containerModeClassic` e `containerModeModern`. |
| `jsonContext` | A documentação inteira de cada idioma em um arquivo JSON, escrito junto com o site e mostrado quando o endereço o pede com `?jsoncontext=<nome do arquivo>` ou quando o botão do cabeçalho o abre; veja Contexto JSON abaixo. `enabled`, `fileName`, `siteAddress`, `versions`, `indent`, `maxFileCharacters`, `view`, `include` e `contentTypes` definem o que ele leva |
| `containerBackToTop` | Desligado; um botão no fim de um container que volta ao topo de uma página longa; consulte Voltar ao topo no fim de um container |
| `containerActions` | À direita, as quatro; o que se faz com um container: copiar, baixar, abrir sozinho e tela inteira, com os ícones; consulte Opções dos containers |
| `containerButtons` | No centro, embaixo do conteúdo; onde ficam os botões que um autor põe em um container; consulte Opções dos containers |
| `documentNavigation` | Aparece no centro, com ícones; Anterior e Próximo: `enabled`, `position`, `display` e `mode`; consulte Posição da navegação de documentos |
| `markdownMarkers` | Ativo; cores do tema para alvos realçados e links no índice; consulte Marcadores de Markdown |
| `nestedMenusEnabled` | true; árvore recursiva, ou destinos em lista plana quando false |
| `routeGuide` | true; breadcrumbs, com sobrescrita por padrão da versão e rota Markdown |
| `accessibility` | Habilitado por padrão; opções de narração na página Acessibilidade |
| `hideThemeSelector` | false; true fixa a família de defaultTheme e oculta seu seletor, mantendo os modos claro/escuro suportados |
| `headerControls` | Todo controle é desenhado; `false` tira um deles do cabeçalho, em qualquer tela: `projectLink`, `versionLinks`, `info`, `preview`, `jsonContext`, `audioPlayer`, `quickNavigation`, `versionSelector`, `languageSelector`, `containerModeSelector`, `themeSelector` e `themeModeToggle`. Um controle retirado mantém o que faz: Ctrl+K continua abrindo a navegação rápida, um endereço continua nomeando a versão, o idioma, o tema, seu modo e o estilo dos containers, e `?jsoncontext=` continua mostrando o contexto JSON. Só a música de fundo, que nada mais toca, para junto com seu botão. O modo foco é desligado com `focusMode.enabled` |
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

## Estilo Modern dos containers

O estilo Modern desenha a mesma documentação como uma página plana: uma única superfície para a página, o cabeçalho e o menu, linhas finas no lugar de caixas, uma coluna de leitura com títulos maiores e um sumário marcado por uma linha lateral. O que é lido mantém a largura e o lugar que o estilo Classic lhe dá, e o menu abre por cima da página como nele: trocar de estilo não move nada. Nada do estilo Classic muda. Escolha o estilo em que o site começa com `site.containerMode.defaultMode`, deixe o leitor escolher ou permita um só estilo com `site.containerMode.allowedModes` (veja `containerMode` acima).

Cada medida, cor e chave do estilo Modern é uma configuração em `site.containerMode.modern`, em um grupo para cada parte da página. Uma configuração omitida mantém o valor inicial; o site escreve apenas o que altera:

```json
{
  "site": {
    "containerMode": {
      "defaultMode": "modern",
      "modern": {
        "header": {
          "shadow": "none",
          "borderWidth": "1px"
        },
        "menu": {
          "width": "280px",
          "itemActiveColor": "var(--secondary)"
        },
        "heading": {
          "h1Size": "2.25rem"
        }
      }
    }
  }
}
```

| Grupo | O que desenha |
| --- | --- |
| `page` | A página atrás de tudo, a fonte, e a largura, o tamanho do texto e a altura de linha do que é lido. `contentPadding` é o espaço em volta do conteúdo em telas com mais de 1024 pixels CSS. `contentMaxWidth` e `contentPadding` começam como o estilo Classic os tem |
| `header` | A barra do topo: superfície, linha inferior, sombra, espaçamento e `blur`, que desfoca o que rola atrás dela (`0px` não desenha desfoque). Tem a largura de `page.contentMaxWidth`, e no mínimo 960 pixels CSS quando a janela os tem, para os controles ficarem em uma linha só |
| `control` | Os botões do cabeçalho, do menu e de um conteúdo (copiar, baixar, tela cheia). `radius` arredonda todos os botões e campos do site |
| `menu` | O menu e seus itens, com `itemGap` entre eles. O menu abre por cima da página, como no estilo Classic; `docked: true` o mantém ao lado da página em telas com mais de 1024 pixels CSS, o que desloca o que é lido para o lado, e `openOnLoad` mostra o menu fixo quando a página carrega |
| `container` | Onde um conteúdo é lido: superfície, borda, arredondamento, sombra e espaçamento |
| `surface` | Os cartões de downloads, links e capas, as imagens e os players |
| `guide` | O sumário de títulos: a linha lateral, o texto e o item que está sendo lido. `alignment` coloca os itens à esquerda (`left`), no centro (`center`) ou à direita (`right`) quando nem a rota nem o site definem (`routeGuideBrandAlignment`), a linha fica do lado em que os itens estão alinhados (nenhuma é desenhada quando estão no centro), e `markerWidth` desenha uma barra ao lado do item que está sendo lido |
| `breadcrumb` | O caminho da página inicial até a página que está sendo lida |
| `navigation` | Os botões de documento anterior e próximo, de um container paginado e de voltar ao topo |
| `heading`, `link`, `code`, `table`, `quote`, `alert` | Como um documento Markdown é desenhado: títulos, links, código, tabelas, citações e as notas que começam com `[!NOTE]` |
| `footer` | A barra do rodapé |

Os valores são escritos como em uma folha de estilos:

- **Uma medida** tem unidade (`12px`, `0.4rem`, `50%`) ou é `0`, e pode ser calculada com `calc()`, `min()`, `max()` ou `clamp()`. Um espaçamento aceita de uma a quatro medidas, e o espaço que deixa em cada lado é no máximo 8% da janela, para que um visual escolhido em uma tela larga mantenha o texto legível no celular.
- **Uma cor** é um código (`#1f2328`), um nome, uma função como `rgb()` ou `color-mix()`, ou uma cor do tema: `var(--primary)`, `var(--secondary)`, `var(--text)`, `var(--text-secondary)`, `var(--background)`, `var(--card-background)`, `var(--card-border)`. Um fundo também aceita um gradiente.
- **Uma sombra** é `none` ou uma ou mais sombras.
- `fontFamily` lista os nomes das fontes sem aspas; `lineHeight` é um número de 1 a 3 e um peso de fonte é um número de 100 a 900.
- `itemAlignment` e `alignment` são `left`, `center` ou `right`; `decoration` e `hoverDecoration` são `none` ou `underline`; `tint` é uma porcentagem.

Um valor que não seja um desses (um texto com `;`, aspas ou `url()`, uma medida sem unidade) é ignorado, e a configuração mantém o valor inicial. As cores de texto começam como as que o tema mantém legíveis na superfície de leitura (`var(--markdown-text)`, `var(--markdown-muted)`, `var(--markdown-link)`); os links começam sublinhados, para não se distinguirem do texto apenas pela cor.

Valor inicial de cada configuração:

| Configuração | Valor inicial |
| --- | --- |
| `page.background` | `var(--card-background)` |
| `page.contentMaxWidth` | `1200px` |
| `page.contentPadding` | `24px 18px 80px` |
| `page.fontFamily` | `system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif` |
| `page.fontSize` | `1rem` |
| `page.lineHeight` | `1.65` |
| `header.background` | `var(--card-background)` |
| `header.borderWidth` | `1px` |
| `header.borderColor` | `var(--card-border)` |
| `header.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `header.blur` | `0px` |
| `header.padding` | `0.5rem 18px` |
| `control.background` | `transparent` |
| `control.hoverBackground` | `color-mix(in srgb, var(--text) 10%, transparent)` |
| `control.borderWidth` | `0px` |
| `control.borderColor` | `var(--card-border)` |
| `control.radius` | `0.4rem` |
| `menu.docked` | `false` |
| `menu.openOnLoad` | `true` |
| `menu.width` | `300px` |
| `menu.background` | `var(--card-background)` |
| `menu.borderWidth` | `1px` |
| `menu.borderColor` | `var(--card-border)` |
| `menu.padding` | `0.75rem 0.5rem` |
| `menu.itemPadding` | `0.375rem 0.75rem` |
| `menu.itemRadius` | `0.25rem` |
| `menu.itemGap` | `2px` |
| `menu.itemAlignment` | `left` |
| `menu.itemFontSize` | `0.95rem` |
| `menu.itemFontWeight` | `500` |
| `menu.itemColor` | `var(--markdown-text, var(--text))` |
| `menu.itemHoverBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `menu.itemActiveBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `menu.itemActiveColor` | `var(--markdown-link, var(--primary))` |
| `container.background` | `transparent` |
| `container.borderWidth` | `0px` |
| `container.borderColor` | `var(--card-border)` |
| `container.radius` | `0.4rem` |
| `container.shadow` | `none` |
| `container.padding` | `0px` |
| `surface.background` | `var(--card-background)` |
| `surface.borderWidth` | `1px` |
| `surface.borderColor` | `var(--card-border)` |
| `surface.hoverBorderColor` | `var(--markdown-link, var(--primary))` |
| `surface.radius` | `0.4rem` |
| `surface.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `guide.alignment` | `left` |
| `guide.background` | `transparent` |
| `guide.ruleWidth` | `1px` |
| `guide.ruleColor` | `var(--card-border)` |
| `guide.padding` | `0.25rem 0 0.25rem 1rem` |
| `guide.fontSize` | `0.8rem` |
| `guide.linkColor` | `var(--markdown-muted, var(--text-secondary))` |
| `guide.activeColor` | `var(--markdown-link, var(--primary))` |
| `guide.activeFontWeight` | `600` |
| `guide.markerWidth` | `0px` |
| `breadcrumb.fontSize` | `0.8rem` |
| `breadcrumb.itemPadding` | `0.4rem 0.8rem` |
| `breadcrumb.itemRadius` | `1.5rem` |
| `breadcrumb.color` | `var(--markdown-text, var(--text))` |
| `breadcrumb.hoverBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `breadcrumb.activeBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `breadcrumb.activeColor` | `var(--markdown-link, var(--primary))` |
| `navigation.background` | `transparent` |
| `navigation.borderWidth` | `1px` |
| `navigation.borderColor` | `var(--card-border)` |
| `navigation.hoverBorderColor` | `var(--markdown-link, var(--primary))` |
| `navigation.radius` | `0.4rem` |
| `navigation.color` | `var(--markdown-text, var(--text))` |
| `navigation.hoverColor` | `var(--markdown-link, var(--primary))` |
| `heading.fontWeight` | `700` |
| `heading.ruleWidth` | `0px` |
| `heading.ruleColor` | `var(--card-border)` |
| `heading.h1Size` | `clamp(2rem, 1.4rem + 2.4vw, 3rem)` |
| `heading.h2Size` | `clamp(1.5rem, 1.25rem + 1vw, 2rem)` |
| `heading.h3Size` | `1.5rem` |
| `link.color` | `var(--markdown-link, var(--primary))` |
| `link.decoration` | `underline` |
| `link.hoverDecoration` | `underline` |
| `code.background` | `var(--markdown-code-background, var(--card-background))` |
| `code.borderWidth` | `1px` |
| `code.borderColor` | `var(--card-border)` |
| `code.radius` | `0.4rem` |
| `table.borderColor` | `var(--card-border)` |
| `table.stripeBackground` | `color-mix(in srgb, var(--text) 4%, transparent)` |
| `table.headerBackground` | `transparent` |
| `table.cellPadding` | `0.75rem` |
| `quote.borderWidth` | `2px` |
| `quote.borderColor` | `var(--card-border)` |
| `quote.color` | `var(--markdown-muted, var(--text-secondary))` |
| `alert.borderWidth` | `5px` |
| `alert.radius` | `0.4rem` |
| `alert.padding` | `1rem` |
| `alert.tint` | `10%` |
| `alert.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `footer.background` | `var(--background)` |
| `footer.borderWidth` | `1px` |
| `footer.borderColor` | `var(--card-border)` |
| `footer.padding` | `1.5rem 18px` |
| `footer.color` | `var(--text-secondary)` |

## Contexto JSON: a documentação inteira em um arquivo

Para cada idioma, a linha de comando escreve um arquivo JSON que leva a documentação inteira da versão mais nova, para ser entregue a um modelo de IA ou lido por um programa:

```text
gitpagedocs/docs/versions/<version>/<language>/jsoncontext/contextjsondocs.json
```

Ele leva o site e as suas configurações, os layouts do projeto, cada menu e submenu com o seu id, e cada página com o seu título, a sua descrição, o seu endereço no site, o que os seus arquivos dizem (Markdown, HTML, diagramas, código, capas, downloads e links) e cada endereço que ela cita: links, imagens, vídeos, áudios, PDFs e arquivos para baixar. Um vídeo ou um áudio guardado em um serviço é dado pelo endereço que o abre, e um arquivo da documentação pelo endereço em que o site o serve, junto com o seu lugar no projeto.

**Abrir no site.** Acrescente `jsoncontext=<nome do arquivo>` ao endereço da documentação. O site mostra o arquivo do idioma que o endereço indica (`lang` ou, na falta dele, `menu`; sem nenhum dos dois, o idioma que está sendo lido) e da versão mostrada (`version`). Ele aparece como um navegador mostra um arquivo JSON: o texto inteiro do arquivo e mais nada; quem seleciona a página e copia leva o arquivo como está guardado:

```text
https://<owner>.github.io/<repo>/?lang=pt&jsoncontext=contextjsondocs.json
https://vidigal-code.github.io/git-page-docs/<owner>/<repo>?menu=en&id=1&jsoncontext=contextjsondocs.json
```

Acrescente `jsoncontextview=page` para ler o mesmo arquivo em uma página do site, com o título, o que ele contém e botões para copiar, salvar, abrir o arquivo guardado e voltar à documentação. Um site com `site.jsonContext.view` em `page` mostra essa página primeiro, e `jsoncontextview=file` pede a ele o próprio arquivo.

**O botão do cabeçalho.** O cabeçalho desenha um botão com um ponto de exclamação que abre o contexto JSON em um modal por cima da página, sem endereço para digitar: uma aba para cada idioma em que a documentação está escrita, começando pelo idioma que está sendo lido, e abaixo dela o arquivo inteiro como está guardado, com botões para copiar, salvar e abrir o arquivo guardado no navegador. Um arquivo só é buscado quando o idioma dele é escolhido. `site.headerControls.jsonContext` em `false` tira o botão, `site.icons.jsonContext` escolhe o ícone dele, e um site que não recebe o arquivo, por ter `site.jsonContext.enabled` em `false` ou por pedir senha, não desenha nenhum.

**Quando é escrito.** Sempre que a linha de comando escreve o site (`gitpagedocs`, `gitpagedocs ai`, `gitpagedocs document`), a partir dos arquivos como estão no disco: por isso ele sempre leva todas as páginas, seja quem for que as escreveu. O estúdio de documentação também o escreve, dentro do que exporta. Depois de uma mudança feita à mão, escreva-o de novo:

```bash
gitpagedocs context
```

**Configurações.** Tudo nele é uma configuração em `site.jsonContext`; a que for omitida fica como começa:

```json
{
  "site": {
    "jsonContext": {
      "fileName": "ai-context.json",
      "versions": "all",
      "include": {
        "layouts": false
      },
      "contentTypes": [
        "md",
        "video",
        "audio",
        "downloads"
      ]
    }
  }
}
```

| Configuração | Começa como | O que faz |
| --- | --- | --- |
| `enabled` | `true` | Escreve os arquivos e deixa o site mostrar um deles quando o endereço pede |
| `fileName` | `"contextjsondocs.json"` | Nome do arquivo escrito em cada idioma: um nome de arquivo terminado em `.json`, sem pasta |
| `siteAddress` | `""` | O endereço em que o site é servido, a partir do qual as páginas e os arquivos são ligados. Vazio usa o endereço em que o site é publicado (o repositório e o caminho de publicação) e depois `site.rendering` |
| `versions` | `"latest"` | `latest` escreve só a versão mais nova; `all` escreve todas as versões que o site lista |
| `indent` | `2` | Espaços de recuo de cada nível, de 0 a 8; `0` escreve o arquivo em uma linha |
| `maxFileCharacters` | `200000` | Um arquivo maior que isso é listado sem o seu texto, marcado com `"textOmitted": "tooLong"` |
| `view` | `"file"` | Como o site mostra o arquivo: `file` é o texto dele e mais nada, como um navegador mostra um arquivo JSON; `page` é uma página do site com botões para copiar e salvar |
| `include.site` | `true` | O nome do site, o seu endereço, os seus idiomas e as suas versões |
| `include.configuration` | `true` | As configurações do site, o que a versão define para todas as páginas e as configurações de cada página |
| `include.layouts` | `true` | Os layouts que o projeto guarda na sua pasta de layouts, com as suas cores |
| `include.menus` | `true` | Os menus e submenus, com os seus ids, na ordem em que o site os mostra |
| `include.pages` | `true` | Uma entrada para cada página |
| `include.text` | `true` | O que os arquivos de uma página dizem: Markdown, HTML, diagramas, código e o conteúdo de capas, downloads e links |
| `include.links` | `true` | Os endereços que cada página cita: links, imagens, vídeos, áudios, PDFs e arquivos para baixar |
| `include.protectedPages` | `false` | Também as páginas que só alguns leitores podem abrir, e o arquivo de um site que pede senha |
| `contentTypes` | `md`, `source-viewer`, `html`, `video`, `audio`, `pdf`, `mmd`, `code`, `downloads`, `home`, `links` | Os tipos de conteúdo cujas páginas e menus são descritos, com os nomes que um endereço lhes dá em `only=<tipo>` |

**O que fica de fora.** O arquivo é aberto a todos que alcançam o site ou o repositório. Um site que pede senha não recebe nenhum, e uma página com `authorization` fica de fora, a menos que `include.protectedPages` esteja ligado. As configurações são copiadas sem `docsAccess`, `auth`, `authorization` e sem nenhum valor guardado sob um nome que indique chave, segredo, token, senha ou credencial. Só arquivos do projeto são lidos, e nenhum que guarde um segredo (`.env`, chaves privadas).

**O formato do arquivo:**

```json
{
  "format": "gitpagedocs-json-context",
  "formatVersion": 1,
  "language": "en",
  "version": "1.0.0",
  "site": {
    "name": "Engine",
    "address": "https://ada.github.io/engine/",
    "defaultLanguage": "en",
    "languages": [
      "en",
      "pt",
      "es"
    ],
    "versions": [
      "1.0.0"
    ]
  },
  "configuration": {
    "site": {
      "defaultTheme": "aurora-dark"
    },
    "version": {
      "routeDefaults": {
        "titlePosition": "center"
      }
    }
  },
  "layouts": [
    {
      "id": "aurora-dark",
      "name": "Aurora Dark",
      "mode": "dark",
      "colors": {
        "primary": "#22c55e"
      }
    }
  ],
  "menus": [
    {
      "id": 1,
      "title": "Guides",
      "type": "md",
      "pageId": 1,
      "submenus": [
        {
          "id": 2,
          "title": "Install",
          "type": "md",
          "pageId": 2
        }
      ]
    }
  ],
  "pages": [
    {
      "id": 1,
      "type": "md",
      "title": "Overview",
      "description": "What the project does",
      "address": "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=1",
      "file": "gitpagedocs/docs/versions/1.0.0/en/md/overview.md",
      "text": "# Overview\n\nRead the [guide](https://example.com/guide).",
      "links": [
        {
          "url": "https://example.com/guide",
          "text": "guide",
          "kind": "link"
        }
      ]
    },
    {
      "id": 5,
      "type": "video",
      "title": "Tour",
      "address": "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=5",
      "media": {
        "kind": "youtube",
        "url": "https://www.youtube.com/watch?v=r8jQ9hVA2qs"
      },
      "links": [
        {
          "url": "https://www.youtube.com/watch?v=r8jQ9hVA2qs",
          "text": "Tour",
          "kind": "video"
        }
      ]
    }
  ]
}
```

Uma página feita de vários conteúdos tem `"type": "composed"` e lista os seus `blocks` pelas páginas que eles mostram. Uma página cujo arquivo é uma configuração (capa, downloads, links, código, diagrama com cenário) a leva em `data`, e os arquivos que ela cita em `files`.


## Adicionar versão ou documento

Crie a pasta da versão com seu config e registre-a em `versionControl.versions` com `id` e `path`. Adicione uma entrada `routesMd` com ID único e caminhos por idioma; acrescente destinos correspondentes no menu. Use `routeDefaults` para valores compartilhados pelas rotas; campos explícitos da rota prevalecem. Consulte Navegação para submenus e sobrescritas de `routeGuide`.

Opções visuais são configuração pública. Nunca coloque credenciais de provedor ou chaves privadas no JSON do site. Os exemplos de Rotas autorizadas demonstram controles no cliente, não proteção de arquivos para download no servidor.

A entrada `quickNavigation` controla a aparência em ícone/texto do botão Ctrl+K. O atalho de teclado e o painel de busca permanecem disponíveis.

> Versão: 0.0.26
