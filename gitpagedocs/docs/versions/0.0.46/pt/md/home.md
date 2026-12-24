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

O `path` de uma rota aponta para uma configuração: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` ou `.ini`. Todos dizem as mesmas coisas, e toda chave é opcional.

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
| `motion` | `false` mostra a capa sem animação de entrada (padrão `true`); um objeto diz como ela se move |
| `css` | Declarações CSS aplicadas à capa |
| `lightCss`, `darkCss` | Declarações CSS para o modo claro e o escuro, no lugar de `css` |
| `actions` | As chamadas para ação, na ordem em que aparecem (até 6) |
| `video` | O vídeo da capa |
| `audio` | O áudio da capa, abaixo das chamadas para ação |
| `image` | A imagem ao lado da introdução, para uma capa sem vídeo |
| `features` | Os destaques abaixo da introdução (até 12) |
| `align` | `start`, `center` ou `end`: como a introdução é alinhada. `auto` (o padrão) centraliza uma capa sem mídia e alinha ao início uma capa com mídia |
| `mediaPosition` | `start` coloca o vídeo ou a imagem antes da introdução; `end` (o padrão), depois |
| `fullHeight` | `false` deixa a capa da altura do que ela mostra, em vez da altura da tela (padrão `true`) |
| `sideMargin` | Espaço à esquerda e à direita da capa aberta sozinha (`?only=home`): `{ "min": 20, "max": 64, "fluid": 4 }`. `min` (0 a 200) e `max` (0 a 400) são pixels, o menor em tela estreita e o maior em tela larga; `fluid` (0 a 25) é a parte da largura da tela, em porcentagem, usada entre os dois. O que não é informado mantém o padrão, os valores mostrados aqui; em `.xml`, `<sideMargin min="20" max="64" fluid="4"/>`. A capa gerada com esta documentação mantém laterais mais largas: `{ "min": 24, "max": 112, "fluid": 6 }` |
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
| `open` | Como abre: `direct` mostra a página no lugar, sem carregar o site de novo, como os botões anterior e próximo da documentação (o padrão para um `route`); `sameTab` carrega o endereço na mesma aba; `newTab` abre uma nova aba (o padrão para um `url`) |
| `newTab` | Atalho de `open`: `true` é `newTab`; `false` é `direct` para um `route` e `sameTab` para um `url`. `open` vence quando os dois são escritos |
| `css`, `lightCss`, `darkCss` | Declarações CSS aplicadas à ação |

Uma ação tem `route` ou `url`, um dos dois. Um `route` mantém o idioma, a versão e o tema que o leitor está usando. Só um `route` abre como `direct`, porque um `url` sai da documentação. Um link `direct` continua sendo um link: o endereço pode ser copiado, e Ctrl ou o botão do meio abrem em outra aba.

## O vídeo

| Chave | O que faz |
| --- | --- |
| `file` | Caminho do vídeo, relativo à pasta da configuração |
| `url` | Endereço de um vídeo guardado em outro lugar (`http` ou `https`); usado no lugar de `file` |
| `provider` | A plataforma que toca o `url`, quando o endereço não diz qual é |
| `title` | Nome do vídeo para tecnologia assistiva |
| `poster` | Imagem mostrada antes de o vídeo tocar: um arquivo da pasta ou um endereço |
| `captions` | Arquivo WebVTT com as legendas: um arquivo da pasta ou um endereço |

O vídeo usa o player do navegador, e enquanto ele toca a rádio e as faixas de áudio do site ficam em pausa. No celular e em qualquer tela estreita, tocar o vídeo o abre em tela cheia. Um caminho que sai da pasta da configuração (`../`), um caminho absoluto e um endereço que não é `http` nem `https` são recusados, e a capa diz o que teve o problema.

Um endereço do YouTube, Vimeo, Spotify, SoundCloud, Bandcamp, Deezer, TikTok, X, LinkedIn ou Instagram é tocado pelo player dessa plataforma: a capa reconhece a plataforma pelo site do endereço, e `provider` a nomeia quando você prefere dizer (`youtube`, `vimeo`, `spotify`, `soundcloud`, `bandcamp`, `deezer`, `tiktok`, `x`, `linkedin`, `instagram`). Para qualquer outra plataforma, use `provider` com `iframe` e informe em `url` o endereço `https` do player dela. Uma plataforma mostra a própria capa e as próprias legendas, e o player fica isolado da página: ele não consegue tirar o leitor da documentação.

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
| `audio` | `audio`: um áudio com as mesmas chaves do áudio da capa |
| `links` | `links`: até 12 links, cada um com as mesmas chaves de uma chamada para ação |
| `cards` | `cards`: até 12 cartões, cada um com `title` (obrigatório), `description`, `icon`, `image`, `alt` e, para o cartão ser um link, `route` ou `url` com `open` |

A `image` de um cartão é um arquivo da pasta da configuração ou um endereço; sem `alt` ela é tratada como decoração. Uma seção sem nada certo fica de fora, e a capa diz o que teve o problema. Os outros contêineres da documentação (Markdown, diagramas, código e os demais) entram na mesma página de uma capa pelo `pages` da versão, que lista os blocos de uma página em ordem.

## Navegação

`navigation` dá à capa um link para trás e um para a frente, com a aparência dos botões anterior e próximo da documentação. Cada um abre uma página (`route`) ou manda o leitor para um endereço (`url`), então uma capa pode levar para dentro da documentação, para outra capa ou para outro site. `previous` e `next` têm as mesmas chaves de uma chamada para ação (`label`, `route` ou `url`, `open`, `icon`, `css`, `lightCss`, `darkCss`); uma navegação tem um deles ou os dois.

```json
{
  "navigation": {
    "alignment": "between",
    "placement": "bottom",
    "display": "both",
    "iconSize": "1.2rem",
    "lightCss": "border-top: 1px solid #e2e8f0; padding-top: 1rem;",
    "previous": { "label": "Overview", "route": 2 },
    "next": { "label": "Community", "url": "https://example.com/community", "icon": "FiUsers", "open": "sameTab" }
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

## Áudio

`audio` toca um som abaixo das chamadas para ação, e uma seção do tipo `audio` toca um mais abaixo. Ele tem um `file` (um caminho na pasta da configuração) ou um `url`, um `title` para tecnologia assistiva e, como o vídeo, um `provider`: um endereço do Spotify, SoundCloud, Bandcamp, Deezer ou de qualquer outra plataforma acima é tocado pelo player dela, e um arquivo pelo player do navegador.

## Animação

`motion` é `true`, `false` ou um objeto que diz como a capa se move. Uma seção pode ter o seu próprio `motion`: ele parte da animação da capa e muda só o que nomeia, e `false` deixa aquela seção parada. A preferência do leitor por menos movimento sempre vence.

```json
{
  "video": { "url": "https://www.youtube.com/watch?v=VIDEO_ID", "title": "A tour of the project" },
  "audio": { "file": "welcome.mp3", "title": "Welcome" },
  "motion": { "effect": "slide", "duration": 0.6, "stagger": 0.12, "distance": 24, "ease": "easeOut", "hoverLift": 4 },
  "sections": [
    { "type": "audio", "title": "Listen", "audio": { "url": "https://open.spotify.com/episode/EPISODE_ID" } },
    { "type": "video", "title": "Another platform", "video": { "url": "https://player.example.com/embed/42", "provider": "iframe" }, "motion": { "effect": "zoom", "once": false } },
    { "type": "text", "title": "Stays still", "motion": false }
  ]
}
```

| Chave | O que faz |
| --- | --- |
| `enabled` | `false` desliga a animação (padrão `true`) |
| `effect` | `rise` (o padrão), `fade`, `slide` ou `zoom` |
| `duration` | Segundos que uma entrada dura, de 0 a 5 (padrão 0.45) |
| `delay` | Segundos antes da primeira entrada, de 0 a 5 (padrão 0) |
| `stagger` | Segundos entre uma parte e a seguinte, de 0 a 1 (padrão 0.08) |
| `distance` | Quanto uma parte percorre, de 0 a 200: pixels para `rise` e `slide`, porcentagem do tamanho para `zoom` (padrão 12) |
| `ease` | `soft` (o padrão), `linear`, `easeIn`, `easeOut` ou `easeInOut` |
| `once` | `false` faz uma seção entrar toda vez que chega à tela (padrão `true`) |
| `amount` | Quanto de uma seção está na tela quando ela entra, de 0 a 1 (padrão 0.15) |
| `hoverLift` | Pixels que uma chamada para ação sobe sob o ponteiro, de 0 a 20 (padrão 2) |
| `pressScale` | Tamanho de uma chamada para ação enquanto pressionada, de 0.5 a 1 (padrão 0.97) |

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
    <next label="Community" url="https://example.com/community" icon="FiUsers" open="sameTab"/>
  </navigation>
</home>
```

Em XML, `<audio>` é o áudio, `provider` é um atributo de `<video>` e de `<audio>`, e um elemento `<motion>` com atributos diz como a capa ou uma `<section>` se move; `motion="false"` continua desligando.

```xml
<home>
  <video url="https://www.youtube.com/watch?v=VIDEO_ID" title="A tour of the project"/>
  <audio file="welcome.mp3" title="Welcome"/>
  <motion effect="slide" duration="0.6" stagger="0.12" distance="24" ease="easeOut" hoverLift="4"/>
  <section type="video" title="Another platform">
    <video url="https://player.example.com/embed/42" provider="iframe"/>
    <motion effect="zoom" once="false"/>
  </section>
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

## Arquivos de texto e vários arquivos

Um arquivo `.txt` tem um `chave = valor` em cada linha. Um ponto no nome coloca uma chave dentro de outra, `#` e `;` começam um comentário, e uma lista ou um objeto é um valor JSON escrito em uma linha:

`home.txt`

```txt
# The texts of the cover and the room at its sides.
title = My project
subtitle = What it does
command = npm install my-project
sideMargin.min = 24
sideMargin.max = 112
sideMargin.fluid = 6
actions = [{"label":"Open the guide","route":1}]
```

Um arquivo `.ini` é igual, com seções: as chaves depois de uma linha `[nome]` ficam dentro de `nome`.

`home.ini`

```ini
title = My project
subtitle = What it does
command = npm install my-project
actions = [{"label":"Open the guide","route":1}]

[sideMargin]
min = 24
max = 112
fluid = 6
```

Qualquer um desses arquivos pode indicar outros em `extends`, para manter em um só lugar o que várias configurações repetem. Os arquivos são unidos na ordem em que são indicados, as listas uma depois da outra, e as chaves da própria configuração são aplicadas por último. Um caminho escrito dentro de um arquivo unido começa na pasta da configuração que a rota indica. Os arquivos abaixo dão o mesmo resultado que os de cima:

`home.json`

```json
{
  "extends": "shared/look.ini",
  "title": "My project",
  "subtitle": "What it does",
  "command": "npm install my-project",
  "actions": [
    {
      "label": "Open the guide",
      "route": 1
    }
  ]
}
```

`shared/look.ini`

```ini
[sideMargin]
min = 24
max = 112
fluid = 6
```

Os formatos que um arquivo indicado pode ter, os limites e o que acontece quando um arquivo não pode ser usado estão em [Uma configuração em vários arquivos](configuration.md).

Os textos do contêiner (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`, `homeAudio`, `homeNavigation`) ficam no menu de idiomas, como todo outro texto do visualizador.

> Versão: 0.0.46
