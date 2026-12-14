# Contêiner de capa

Home é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid, código e downloads. Uma rota de capa é a página de entrada de uma documentação: uma linha curta, um título, um subtítulo, uma introdução, um comando pronto para copiar, chamadas para ação que abrem uma página ou um endereço, um vídeo e uma fileira de destaques. Tudo o que ela mostra vem de um arquivo de configuração, então a capa é sua da primeira palavra à última cor.

A capa tem a altura da tela e segue o layout ativo e o modo claro ou escuro. As partes aparecem uma depois da outra, com um efeito leve de entrada que respeita a preferência de movimento reduzido do leitor. Em uma página larga a introdução e o vídeo ficam lado a lado; em uma estreita ficam um embaixo do outro, e o vídeo abre em tela cheia assim que começa a tocar.

## Rotas

Uma rota lista uma configuração por idioma do site em `routesHome`, e `menusHeaderHome` a coloca no menu. `home` tem o seu lugar em `hierarchyPage` e `hierarchyMenu`, e `?only=home` abre a capa sozinha, sem nada da documentação em volta. Os arquivos de uma capa ficam na pasta `home` de cada idioma.

```json
{
  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9 },
  "routesHome": [
    {
      "id": 100,
      "path": { "en": "docs/en/home/home.json", "pt": "docs/pt/home/home.json" },
      "title": { "en": "Cover", "pt": "Capa" }
    }
  ],
  "menusHeaderHome": [
    { "id": 100, "en": { "title": "Cover", "pathClick": "page:100" }, "pt": { "title": "Capa", "pathClick": "page:100" } }
  ]
}
```

As chaves de estilo do contêiner, autorização e paginação das outras rotas também funcionam aqui. O título da rota é usado quando o arquivo de configuração não tem um.

## O arquivo de configuração

O `path` de uma rota aponta para uma configuração: `.json`, `.xml`, `.config.js` ou `.config.ts`. Os quatro dizem as mesmas coisas, e toda chave é opcional.

```json
{
  "eyebrow": "Documentation",
  "title": "My project",
  "subtitle": "What the project does, in one line.",
  "introduction": "A paragraph that says what the reader finds in these pages.",
  "command": "npm install my-project",
  "motion": true,
  "lightCss": "background: #f8fafc;",
  "darkCss": "background: #0b1020;",
  "actions": [
    { "label": "Open the documentation", "route": 1, "style": "primary", "icon": "FiBookOpen" },
    { "label": "See it on GitHub", "url": "https://github.com/me/my-project", "style": "secondary", "icon": "FiGithub" }
  ],
  "video": { "file": "introduction.mp4", "title": "Introduction", "poster": "introduction.jpg", "captions": "introduction.vtt" },
  "features": [
    { "title": "Fast", "description": "Ready in one command.", "icon": "FiZap" },
    { "title": "Open", "description": "Everything is in your repository.", "icon": "FiUnlock" }
  ]
}
```

| Chave | O que faz |
| --- | --- |
| `eyebrow` | Linha curta acima do título |
| `title`, `subtitle` | O nome da documentação e o que ela é, em uma linha |
| `introduction` | Parágrafo que apresenta a documentação |
| `command` | Um comando mostrado pronto para copiar, com botão de copiar |
| `motion` | `false` mostra a capa sem animação de entrada (padrão `true`) |
| `css` | Declarações CSS aplicadas à capa |
| `lightCss`, `darkCss` | Declarações CSS para o modo claro e o escuro, no lugar de `css` |
| `actions` | As chamadas para ação, na ordem em que aparecem (até 6) |
| `video` | O vídeo da capa |
| `image` | A imagem ao lado da introdução, para uma capa sem vídeo |
| `features` | Os destaques abaixo da introdução (até 12) |
| `align` | `start` ou `center`: como a introdução é alinhada. `auto` (o padrão) centraliza uma capa sem mídia e alinha ao início uma capa com mídia |
| `mediaPosition` | `start` coloca o vídeo ou a imagem antes da introdução; `end` (o padrão), depois |
| `fullHeight` | `false` deixa a capa da altura do que ela mostra, em vez da altura da tela (padrão `true`) |
| `sections` | As partes da capa abaixo dos destaques, na ordem em que aparecem (até 12) |
| `navigation` | Um link para trás e um para a frente, com a aparência dos botões anterior e próximo da documentação |

## Chamadas para ação

| Chave | O que faz |
| --- | --- |
| `label` | Texto da ação (obrigatório) |
| `route` | Id da página da documentação que a ação abre |
| `url` | Endereço que a ação abre (`http` ou `https`); usado no lugar de `route` |
| `style` | `primary` (o padrão) ou `secondary` |
| `icon` | Tag de um ícone React (`FiBookOpen`) |
| `newTab` | Abre em uma nova aba; é o padrão para um `url` |
| `css`, `lightCss`, `darkCss` | Declarações CSS aplicadas à ação |

Uma ação tem `route` ou `url`, um dos dois. Um `route` mantém o idioma, a versão e o tema que o leitor está usando.

## O vídeo

| Chave | O que faz |
| --- | --- |
| `file` | Caminho do vídeo, relativo à pasta da configuração |
| `url` | Endereço de um vídeo guardado em outro lugar (`http` ou `https`); usado no lugar de `file` |
| `title` | Nome do vídeo para tecnologia assistiva |
| `poster` | Imagem mostrada antes de o vídeo tocar: um arquivo da pasta ou um endereço |
| `captions` | Arquivo WebVTT com as legendas: um arquivo da pasta ou um endereço |

O vídeo usa o player do navegador, e enquanto ele toca a rádio e as faixas de áudio do site ficam em pausa. No celular e em qualquer tela estreita, tocar o vídeo o abre em tela cheia. Um caminho que sai da pasta da configuração (`../`), um caminho absoluto e um endereço que não é `http` nem `https` são recusados, e a capa diz o que teve o problema.

## Destaques

Cada entrada de `features` tem um `title` (obrigatório), uma `description` e um `icon`. Eles são dispostos em quantas colunas a largura permitir.

## A imagem

Uma capa sem vídeo pode mostrar uma imagem ao lado da introdução. `image` tem um `file` (um caminho na pasta da configuração) ou uma `url` (`http` ou `https`), um `alt` que diz o que a imagem mostra (obrigatório) e uma `caption`. Quando a capa tem vídeo e imagem, o vídeo é mostrado.

## Seções

`sections` é onde o resto da capa é montado: cada entrada é uma parte abaixo dos destaques, e a capa as mostra na ordem em que foram escritas. Toda seção tem um `type` e pode ter um `title`, um `text` (um parágrafo por linha) e o seu próprio `css`, `lightCss` e `darkCss`. Cada uma entra quando chega à tela.

```json
{
  "title": "My project",
  "align": "start",
  "mediaPosition": "start",
  "fullHeight": true,
  "image": { "file": "cover.png", "alt": "The site open on a phone", "caption": "The site on a phone" },
  "sections": [
    { "type": "text", "title": "Why", "text": "The first paragraph.\nThe second paragraph." },
    { "type": "images", "title": "Screens", "images": [
      { "file": "screens/search.png", "alt": "The search screen", "caption": "Search" },
      { "url": "https://example.com/images/themes.png", "alt": "The list of themes" }
    ] },
    { "type": "video", "title": "A tour", "video": { "file": "tour.mp4", "poster": "tour.jpg", "captions": "tour.vtt" } },
    { "type": "links", "title": "Keep reading", "links": [
      { "label": "Guides", "route": 3, "icon": "FiBook" },
      { "label": "Community", "url": "https://example.com/community", "style": "secondary" }
    ] },
    { "type": "cards", "title": "Where to start", "lightCss": "background: #f1f5f9; padding: 1.5rem; border-radius: 16px;", "cards": [
      { "title": "Install", "description": "One command.", "icon": "FiTerminal", "image": "cards/install.png", "alt": "A terminal", "route": 1 },
      { "title": "Source", "description": "The repository.", "url": "https://github.com/me/my-project" },
      { "title": "Free", "description": "A card that opens nothing." }
    ] }
  ]
}
```

| `type` | O que a seção tem |
| --- | --- |
| `text` | Só o seu `title` e o seu `text` |
| `images` | `images`: até 12 imagens, cada uma com `file` ou `url`, `alt` (obrigatório) e `caption` |
| `video` | `video`: um vídeo com as mesmas chaves do vídeo da capa |
| `links` | `links`: até 12 links, cada um com as mesmas chaves de uma chamada para ação |
| `cards` | `cards`: até 12 cartões, cada um com `title` (obrigatório), `description`, `icon`, `image`, `alt` e, para o cartão ser um link, `route` ou `url` com `newTab` |

A `image` de um cartão é um arquivo da pasta da configuração ou um endereço; sem `alt` ela é tratada como decoração. Uma seção sem nada certo fica de fora, e a capa diz o que teve o problema. Os outros contêineres da documentação (Markdown, diagramas, código e os demais) entram na mesma página de uma capa pelo `pages` da versão, que lista os blocos de uma página em ordem.

## Navegação

`navigation` dá à capa um link para trás e um para a frente, com a aparência dos botões anterior e próximo da documentação. Cada um abre uma página (`route`) ou manda o leitor para um endereço (`url`), então uma capa pode levar para dentro da documentação, para outra capa ou para outro site. `previous` e `next` têm as mesmas chaves de uma chamada para ação (`label`, `route` ou `url`, `icon`, `newTab`, `css`, `lightCss`, `darkCss`); uma navegação tem um deles ou os dois.

```json
{
  "navigation": {
    "alignment": "between",
    "placement": "bottom",
    "display": "both",
    "iconSize": "1.2rem",
    "lightCss": "border-top: 1px solid #e2e8f0; padding-top: 1rem;",
    "previous": { "label": "Overview", "route": 2 },
    "next": { "label": "Community", "url": "https://example.com/community", "icon": "FiUsers", "newTab": false }
  }
}
```

| Chave | O que faz |
| --- | --- |
| `previous`, `next` | O link para trás e o link para a frente |
| `alignment` | `left`, `center`, `right` (o padrão) ou `between`, que manda um link para cada ponta |
| `placement` | `top` (acima da introdução), `bottom` (abaixo das seções, o padrão) ou `both` |
| `display` | `icon` (o padrão), `text` ou `both` |
| `iconSize` | Tamanho CSS dos ícones, como `1.2rem` |
| `css`, `lightCss`, `darkCss` | Declarações CSS aplicadas à navegação |

Um link sem `icon` mostra a seta do seu lado. Um link mostrado como ícone é nomeado pelo seu `label` para tecnologia assistiva, e a navegação é nomeada por `homeNavigation` do menu de idiomas.

## XML

Cada chave de texto é um elemento filho ou um atributo, cada `<action>` é uma chamada para ação, `<video>` é o vídeo, `<image>` a imagem e cada `<feature>` é um destaque. Cada `<section>` é uma seção, e tem os seus elementos `<image>`, `<video>`, `<link>` ou `<card>`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<home motion="true">
  <eyebrow>Documentation</eyebrow>
  <title>My project</title>
  <subtitle>What the project does, in one line.</subtitle>
  <introduction>A paragraph that says what the reader finds in these pages.</introduction>
  <command>npm install my-project</command>
  <action label="Open the documentation" route="1" style="primary" icon="FiBookOpen"/>
  <action label="See it on GitHub" url="https://github.com/me/my-project" style="secondary"/>
  <video file="introduction.mp4" title="Introduction" poster="introduction.jpg" captions="introduction.vtt"/>
  <feature icon="FiZap">
    <title>Fast</title>
    <description>Ready in one command.</description>
  </feature>
</home>
```

```xml
<home align="start" mediaPosition="start" fullHeight="true">
  <title>My project</title>
  <image file="cover.png" alt="The site open on a phone" caption="The site on a phone"/>
  <section type="text" title="Why">
    <text>The first paragraph.</text>
  </section>
  <section type="images" title="Screens">
    <image file="screens/search.png" alt="The search screen" caption="Search"/>
  </section>
  <section type="video" title="A tour">
    <video file="tour.mp4" poster="tour.jpg" captions="tour.vtt"/>
  </section>
  <section type="links" title="Keep reading">
    <link label="Guides" route="3" icon="FiBook"/>
  </section>
  <section type="cards" title="Where to start">
    <card title="Install" description="One command." icon="FiTerminal" image="cards/install.png" alt="A terminal" route="1"/>
  </section>
</home>
```

```xml
<home>
  <navigation alignment="between" placement="bottom" display="both" iconSize="1.2rem">
    <previous label="Overview" route="2"/>
    <next label="Community" url="https://example.com/community" icon="FiUsers" newTab="false"/>
  </navigation>
</home>
```

## JavaScript e TypeScript

Um arquivo `.config.js` ou `.config.ts` exporta o mesmo objeto. O arquivo é lido como dado: ele não é executado.

```ts
const config = {
  title: "My project",
  introduction: "A paragraph that says what the reader finds in these pages.",
  actions: [{ label: "Open the documentation", route: 1 }],
  video: { url: "https://example.com/videos/introduction.mp4" },
};

export default config;
```

Os textos do contêiner (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`, `homeNavigation`) ficam no menu de idiomas, como todo outro texto do visualizador.

> Versão: 0.0.11
