/**
 * Guide page of the cover container, in every language of the generated
 * documentation: routes, the configuration file in each of its formats, the calls
 * to action, the video, the image, the highlights, the layout, the sections
 * and the navigation.
 */

import { HOME_COVER_SIDE_MARGIN } from "../data/home-cover-side-margin.mjs";
import { containerConfigPartsSection } from "./container-config-parts.mjs";

const FENCE = "```";
/** The side margin of the generated cover, written on one line as a configuration file shows it. */
const COVER_SIDE_MARGIN_TEXT = JSON.stringify(HOME_COVER_SIDE_MARGIN, null, 1).replaceAll(/\n\s*/g, " ");

const ROUTE_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9 },',
  '  "routesHome": [',
  "    {",
  '      "id": 100,',
  '      "path": { "en": "docs/en/home/home.json", "pt": "docs/pt/home/home.json" },',
  '      "title": { "en": "Cover", "pt": "Capa" }',
  "    }",
  "  ],",
  '  "menusHeaderHome": [',
  '    { "id": 100, "en": { "title": "Cover", "pathClick": "page:100" }, "pt": { "title": "Capa", "pathClick": "page:100" } }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const JSON_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "eyebrow": "Documentation",',
  '  "title": "My project",',
  '  "subtitle": "What the project does, in one line.",',
  '  "introduction": "A paragraph that says what the reader finds in these pages.",',
  '  "command": "npm install my-project",',
  '  "motion": true,',
  '  "lightCss": "background: #f8fafc;",',
  '  "darkCss": "background: #0b1020;",',
  '  "actions": [',
  '    { "label": "Open the documentation", "route": 1, "style": "primary", "icon": "FiBookOpen" },',
  '    { "label": "See it on GitHub", "url": "https://github.com/me/my-project", "style": "secondary", "icon": "FiGithub" }',
  "  ],",
  '  "video": { "file": "introduction.mp4", "title": "Introduction", "poster": "introduction.jpg", "captions": "introduction.vtt" },',
  '  "features": [',
  '    { "title": "Fast", "description": "Ready in one command.", "icon": "FiZap" },',
  '    { "title": "Open", "description": "Everything is in your repository.", "icon": "FiUnlock" }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const XML_EXAMPLE = [
  `${FENCE}xml`,
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<home motion="true">',
  "  <eyebrow>Documentation</eyebrow>",
  "  <title>My project</title>",
  "  <subtitle>What the project does, in one line.</subtitle>",
  "  <introduction>A paragraph that says what the reader finds in these pages.</introduction>",
  "  <command>npm install my-project</command>",
  '  <action label="Open the documentation" route="1" style="primary" icon="FiBookOpen"/>',
  '  <action label="See it on GitHub" url="https://github.com/me/my-project" style="secondary"/>',
  '  <video file="introduction.mp4" title="Introduction" poster="introduction.jpg" captions="introduction.vtt"/>',
  '  <feature icon="FiZap">',
  "    <title>Fast</title>",
  "    <description>Ready in one command.</description>",
  "  </feature>",
  "</home>",
  FENCE,
].join("\n");

const MODULE_EXAMPLE = [
  `${FENCE}ts`,
  "const config = {",
  '  title: "My project",',
  '  introduction: "A paragraph that says what the reader finds in these pages.",',
  '  actions: [{ label: "Open the documentation", route: 1 }],',
  '  video: { url: "https://example.com/videos/introduction.mp4" },',
  "};",
  "",
  "export default config;",
  FENCE,
].join("\n");

const SECTIONS_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "title": "My project",',
  '  "align": "start",',
  '  "mediaPosition": "start",',
  '  "fullHeight": true,',
  '  "image": { "file": "cover.png", "alt": "The site open on a phone", "caption": "The site on a phone" },',
  '  "sections": [',
  String.raw`    { "type": "text", "title": "Why", "text": "The first paragraph.\nThe second paragraph." },`,
  '    { "type": "images", "title": "Screens", "images": [',
  '      { "file": "screens/search.png", "alt": "The search screen", "caption": "Search" },',
  '      { "url": "https://example.com/images/themes.png", "alt": "The list of themes" }',
  "    ] },",
  '    { "type": "video", "title": "A tour", "video": { "file": "tour.mp4", "poster": "tour.jpg", "captions": "tour.vtt" } },',
  '    { "type": "links", "title": "Keep reading", "links": [',
  '      { "label": "Guides", "route": 3, "icon": "FiBook" },',
  '      { "label": "Community", "url": "https://example.com/community", "style": "secondary" }',
  "    ] },",
  '    { "type": "cards", "title": "Where to start", "lightCss": "background: #f1f5f9; padding: 1.5rem; border-radius: 16px;", "cards": [',
  '      { "title": "Install", "description": "One command.", "icon": "FiTerminal", "image": "cards/install.png", "alt": "A terminal", "route": 1 },',
  '      { "title": "Source", "description": "The repository.", "url": "https://github.com/me/my-project" },',
  '      { "title": "Free", "description": "A card that opens nothing." }',
  "    ] }",
  "  ]",
  "}",
  FENCE,
].join("\n");

const XML_SECTIONS_EXAMPLE = [
  `${FENCE}xml`,
  '<home align="start" mediaPosition="start" fullHeight="true">',
  "  <title>My project</title>",
  '  <image file="cover.png" alt="The site open on a phone" caption="The site on a phone"/>',
  '  <section type="text" title="Why">',
  "    <text>The first paragraph.</text>",
  "  </section>",
  '  <section type="images" title="Screens">',
  '    <image file="screens/search.png" alt="The search screen" caption="Search"/>',
  "  </section>",
  '  <section type="video" title="A tour">',
  '    <video file="tour.mp4" poster="tour.jpg" captions="tour.vtt"/>',
  "  </section>",
  '  <section type="links" title="Keep reading">',
  '    <link label="Guides" route="3" icon="FiBook"/>',
  "  </section>",
  '  <section type="cards" title="Where to start">',
  '    <card title="Install" description="One command." icon="FiTerminal" image="cards/install.png" alt="A terminal" route="1"/>',
  "  </section>",
  "</home>",
  FENCE,
].join("\n");

const NAVIGATION_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "navigation": {',
  '    "alignment": "between",',
  '    "placement": "bottom",',
  '    "display": "both",',
  '    "iconSize": "1.2rem",',
  '    "lightCss": "border-top: 1px solid #e2e8f0; padding-top: 1rem;",',
  '    "previous": { "label": "Overview", "route": 2 },',
  '    "next": { "label": "Community", "url": "https://example.com/community", "icon": "FiUsers", "open": "sameTab" }',
  "  }",
  "}",
  FENCE,
].join("\n");

const XML_NAVIGATION_EXAMPLE = [
  `${FENCE}xml`,
  "<home>",
  '  <navigation alignment="between" placement="bottom" display="both" iconSize="1.2rem">',
  '    <previous label="Overview" route="2"/>',
  '    <next label="Community" url="https://example.com/community" icon="FiUsers" open="sameTab"/>',
  "  </navigation>",
  "</home>",
  FENCE,
].join("\n");

const MOTION_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "video": { "url": "https://www.youtube.com/watch?v=VIDEO_ID", "title": "A tour of the project" },',
  '  "audio": { "file": "welcome.mp3", "title": "Welcome" },',
  '  "motion": { "effect": "slide", "duration": 0.6, "stagger": 0.12, "distance": 24, "ease": "easeOut", "hoverLift": 4 },',
  '  "sections": [',
  '    { "type": "audio", "title": "Listen", "audio": { "url": "https://open.spotify.com/episode/EPISODE_ID" } },',
  '    { "type": "video", "title": "Another platform", "video": { "url": "https://player.example.com/embed/42", "provider": "iframe" }, "motion": { "effect": "zoom", "once": false } },',
  '    { "type": "text", "title": "Stays still", "motion": false }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const XML_MOTION_EXAMPLE = [
  `${FENCE}xml`,
  "<home>",
  '  <video url="https://www.youtube.com/watch?v=VIDEO_ID" title="A tour of the project"/>',
  '  <audio file="welcome.mp3" title="Welcome"/>',
  '  <motion effect="slide" duration="0.6" stagger="0.12" distance="24" ease="easeOut" hoverLift="4"/>',
  '  <section type="video" title="Another platform">',
  '    <video url="https://player.example.com/embed/42" provider="iframe"/>',
  '    <motion effect="zoom" once="false"/>',
  "  </section>",
  "</home>",
  FENCE,
].join("\n");

export const HOME_DOCS = {
  en: `# Cover container

Home is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid, code and downloads. A cover route is the front page of a documentation: a short line, a title, a subtitle, an introduction, a command ready to copy, calls to action that open a page or an address, a video and a row of highlights. Everything it shows comes from one configuration file, so the cover is yours from the first word to the last color.

The cover is as tall as the screen and follows the active layout and its light or dark mode. Its parts fade and rise into place one after the other, a light entrance that respects the reduced-motion preference of the reader. On a wide page the introduction and the video sit side by side; on a narrow one they are one under the other, and the video opens in fullscreen as soon as it plays.

## Routes

A route lists one configuration per language of the site under \`routesHome\`, and \`menusHeaderHome\` puts it in the menu. \`home\` takes its place in \`hierarchyPage\` and \`hierarchyMenu\`, and \`?only=home\` opens the cover on its own, with nothing of the documentation around it. The files of a cover are kept in the \`home\` folder of each language.

${ROUTE_EXAMPLE}

The container style, authorization and pagination keys of the other routes work here too. The title of the route is used when the configuration file has none.

## The configuration file

The \`path\` of a route names a configuration: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` or \`.ini\`. All of them say the same things, and every key is optional.

${JSON_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`eyebrow\` | Short line above the title |
| \`title\`, \`subtitle\` | The name of the documentation and what it is, in one line |
| \`introduction\` | Paragraph that introduces the documentation |
| \`command\` | A command shown ready to copy, with a copy button |
| \`motion\` | \`false\` shows the cover with no entrance animation (default \`true\`); an object says how it moves |
| \`css\` | CSS declarations applied to the cover |
| \`lightCss\`, \`darkCss\` | CSS declarations for the light and the dark mode, in place of \`css\` |
| \`actions\` | The calls to action, in the order they are shown (up to 6) |
| \`video\` | The video of the cover |
| \`audio\` | The audio of the cover, under its calls to action |
| \`image\` | The image beside the introduction, for a cover without a video |
| \`features\` | The highlights under the introduction (up to 12) |
| \`align\` | \`start\`, \`center\` or \`end\`: how the introduction is aligned. \`auto\` (the default) centers a cover without media and starts one with it |
| \`mediaPosition\` | \`start\` puts the video or the image before the introduction; \`end\` (the default) after it |
| \`fullHeight\` | \`false\` makes the cover as tall as what it shows, in place of as tall as the screen (default \`true\`) |
| \`sideMargin\` | Space at the left and at the right of the cover opened on its own (\`?only=home\`): \`{ "min": 20, "max": 64, "fluid": 4 }\`. \`min\` (0 to 200) and \`max\` (0 to 400) are pixels, the least on a narrow screen and the most on a wide one; \`fluid\` (0 to 25) is the share of the width of the screen, in percent, taken between the two. What is left out keeps its default, the values shown here; in \`.xml\`, \`<sideMargin min="20" max="64" fluid="4"/>\`. The cover generated with this documentation keeps wider sides: \`${COVER_SIDE_MARGIN_TEXT}\` |
| \`sections\` | The parts of the cover under its highlights, in the order they are shown (up to 12) |
| \`navigation\` | A link back and a link forward, with the look of the previous and next buttons of the documentation |

## Calls to action

| Key | What it does |
| --- | --- |
| \`label\` | Text of the action (required) |
| \`route\` | Id of the page of the documentation the action opens |
| \`url\` | Address the action opens (\`http\` or \`https\`); used in place of \`route\` |
| \`style\` | \`primary\` (the default) or \`secondary\` |
| \`icon\` | Tag of a React icon (\`FiBookOpen\`) |
| \`open\` | How it opens: \`direct\` shows the page in place, without loading the site again, as the previous and next buttons of the documentation do (the default for a \`route\`); \`sameTab\` loads the address in the tab; \`newTab\` opens a new tab (the default for a \`url\`) |
| \`newTab\` | Short for \`open\`: \`true\` is \`newTab\`; \`false\` is \`direct\` for a \`route\` and \`sameTab\` for a \`url\`. \`open\` wins when both are written |
| \`css\`, \`lightCss\`, \`darkCss\` | CSS declarations applied to the action |

An action has \`route\` or \`url\`, one of the two. A \`route\` keeps the language, the version and the theme the reader is using. Only a \`route\` opens as \`direct\`, since a \`url\` leaves the documentation. A \`direct\` link is still a link: its address can be copied, and Ctrl or the middle button open it in another tab.

## The video

| Key | What it does |
| --- | --- |
| \`file\` | Path of the video, relative to the folder of the configuration |
| \`url\` | Address of a video kept somewhere else, or of a video on a platform (\`http\` or \`https\`); used in place of \`file\` |
| \`provider\` | The platform that plays the \`url\`, when the address does not tell it |
| \`title\` | Name of the video for assistive technology |
| \`poster\` | Picture shown before the video plays: a file of the folder or an address |
| \`captions\` | WebVTT file with the captions: a file of the folder or an address |

The video uses the player of the browser, and while it plays the radio and the audio tracks of the site are paused. On a phone and on any narrow screen, playing the video opens it in fullscreen. A path that leaves the folder of the configuration (\`../\`), an absolute path and an address that is not \`http\` or \`https\` are refused, and the cover says what had the problem.

An address of YouTube, Vimeo, Spotify, SoundCloud, Bandcamp, Deezer, TikTok, X, LinkedIn or Instagram is played by the player of that platform: the cover tells the platform by the site of the address, and \`provider\` names it when you prefer to say it (\`youtube\`, \`vimeo\`, \`spotify\`, \`soundcloud\`, \`bandcamp\`, \`deezer\`, \`tiktok\`, \`x\`, \`linkedin\`, \`instagram\`). For any other platform, set \`provider\` to \`iframe\` and give the \`https\` address of its player as \`url\`. A platform shows its own poster and captions, and its player is kept apart from the page: it cannot take the reader away from the documentation.

## Highlights

Each entry of \`features\` has a \`title\` (required), a \`description\` and an \`icon\`. They are laid out in as many columns as the width allows.

## The image

A cover without a video can show an image beside its introduction. \`image\` has a \`file\` (a path in the folder of the configuration) or a \`url\` (\`http\` or \`https\`), an \`alt\` that says what the image shows (required) and a \`caption\`. When the cover has a video and an image, the video is shown.

## Sections

\`sections\` is where the rest of the cover is built: each entry is one part under the highlights, and the cover shows them in the order they are written. Every section has a \`type\` and may have a \`title\`, a \`text\` (one paragraph per line) and its own \`css\`, \`lightCss\` and \`darkCss\`. Each one enters when it reaches the screen.

${SECTIONS_EXAMPLE}

| \`type\` | What the section holds |
| --- | --- |
| \`text\` | Only its \`title\` and its \`text\` |
| \`images\` | \`images\`: up to 12 images, each with \`file\` or \`url\`, \`alt\` (required) and \`caption\` |
| \`video\` | \`video\`: a video with the same keys as the video of the cover |
| \`audio\` | \`audio\`: an audio with the same keys as the audio of the cover |
| \`links\` | \`links\`: up to 12 links, each with the same keys as a call to action |
| \`cards\` | \`cards\`: up to 12 cards, each with \`title\` (required), \`description\`, \`icon\`, \`image\`, \`alt\` and, to make the card a link, \`route\` or \`url\` with \`open\` |

The \`image\` of a card is a file of the folder of the configuration or an address; without \`alt\` it is treated as decoration. A section with nothing right in it is left out, and the cover says what had the problem. Other containers of the documentation (Markdown, diagrams, code and the rest) join a cover on the same page through the \`pages\` of the version, which lists the blocks of a page in order.

## Navigation

\`navigation\` gives the cover a link back and a link forward, with the look of the previous and next buttons of the documentation. Each one opens a page (\`route\`) or sends the reader to a web address (\`url\`), so a cover can lead into the documentation, to another cover or to another site. \`previous\` and \`next\` have the same keys as a call to action (\`label\`, \`route\` or \`url\`, \`open\`, \`icon\`, \`css\`, \`lightCss\`, \`darkCss\`); a navigation has one of them or both.

${NAVIGATION_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`previous\`, \`next\` | The link back and the link forward |
| \`alignment\` | \`left\`, \`center\`, \`right\` (the default) or \`between\`, which sends one link to each end |
| \`placement\` | \`top\` (above the introduction), \`bottom\` (under the sections, the default) or \`both\` |
| \`display\` | \`icon\` (the default), \`text\` or \`both\` |
| \`iconSize\` | CSS size of the icons, such as \`1.2rem\` |
| \`css\`, \`lightCss\`, \`darkCss\` | CSS declarations applied to the navigation |

A link without an \`icon\` shows the chevron of its side. A link shown as an icon is named by its \`label\` for assistive technology, and the navigation is named by \`homeNavigation\` of the language menu.

## Audio

\`audio\` plays a sound under the calls to action, and a section of type \`audio\` plays one further down. It has a \`file\` (a path in the folder of the configuration) or a \`url\`, a \`title\` for assistive technology and, as a video, a \`provider\`: an address of Spotify, SoundCloud, Bandcamp, Deezer or any other platform above is played by its player, and a file by the player of the browser.

## Motion

\`motion\` is \`true\`, \`false\` or an object that says how the cover moves. A section may have a \`motion\` of its own: it starts from the motion of the cover and changes only what it names, and \`false\` keeps that section still. The reduced-motion preference of the reader always wins.

${MOTION_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`enabled\` | \`false\` turns the motion off (default \`true\`) |
| \`effect\` | \`rise\` (the default), \`fade\`, \`slide\` or \`zoom\` |
| \`duration\` | Seconds an entrance lasts, from 0 to 5 (default 0.45) |
| \`delay\` | Seconds before the first entrance, from 0 to 5 (default 0) |
| \`stagger\` | Seconds between one part and the next, from 0 to 1 (default 0.08) |
| \`distance\` | How far a part travels, from 0 to 200: pixels for \`rise\` and \`slide\`, percent of its size for \`zoom\` (default 12) |
| \`ease\` | \`soft\` (the default), \`linear\`, \`easeIn\`, \`easeOut\` or \`easeInOut\` |
| \`once\` | \`false\` makes a section enter every time it reaches the screen (default \`true\`) |
| \`amount\` | How much of a section is on the screen when it enters, from 0 to 1 (default 0.15) |
| \`hoverLift\` | Pixels a call to action lifts under the pointer, from 0 to 20 (default 2) |
| \`pressScale\` | Size of a call to action while pressed, from 0.5 to 1 (default 0.97) |

## XML

Every text key is a child element or an attribute, each \`<action>\` is a call to action, \`<video>\` is the video, \`<image>\` the image and each \`<feature>\` is a highlight. Each \`<section>\` is a section, and holds its \`<image>\`, \`<video>\`, \`<link>\` or \`<card>\` elements.

${XML_EXAMPLE}

${XML_SECTIONS_EXAMPLE}

${XML_NAVIGATION_EXAMPLE}

In XML, \`<audio>\` is the audio, \`provider\` is an attribute of \`<video>\` and of \`<audio>\`, and a \`<motion>\` element with attributes says how the cover or a \`<section>\` moves; \`motion="false"\` still turns it off.

${XML_MOTION_EXAMPLE}

## JavaScript and TypeScript

A \`.config.js\` or \`.config.ts\` file exports the same object. The file is read as data: it is not run.

${MODULE_EXAMPLE}

${containerConfigPartsSection("home", "en")}

The texts of the container (\`homeIssues\`, \`homeCopyCommand\`, \`homeCommandCopied\`, \`homeVideo\`, \`homeFeatures\`, \`homeAudio\`, \`homeNavigation\`) are in the language menu, like every other text of the viewer.
`,
  pt: `# Contêiner de capa

Home é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid, código e downloads. Uma rota de capa é a página de entrada de uma documentação: uma linha curta, um título, um subtítulo, uma introdução, um comando pronto para copiar, chamadas para ação que abrem uma página ou um endereço, um vídeo e uma fileira de destaques. Tudo o que ela mostra vem de um arquivo de configuração, então a capa é sua da primeira palavra à última cor.

A capa tem a altura da tela e segue o layout ativo e o modo claro ou escuro. As partes aparecem uma depois da outra, com um efeito leve de entrada que respeita a preferência de movimento reduzido do leitor. Em uma página larga a introdução e o vídeo ficam lado a lado; em uma estreita ficam um embaixo do outro, e o vídeo abre em tela cheia assim que começa a tocar.

## Rotas

Uma rota lista uma configuração por idioma do site em \`routesHome\`, e \`menusHeaderHome\` a coloca no menu. \`home\` tem o seu lugar em \`hierarchyPage\` e \`hierarchyMenu\`, e \`?only=home\` abre a capa sozinha, sem nada da documentação em volta. Os arquivos de uma capa ficam na pasta \`home\` de cada idioma.

${ROUTE_EXAMPLE}

As chaves de estilo do contêiner, autorização e paginação das outras rotas também funcionam aqui. O título da rota é usado quando o arquivo de configuração não tem um.

## O arquivo de configuração

O \`path\` de uma rota aponta para uma configuração: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` ou \`.ini\`. Todos dizem as mesmas coisas, e toda chave é opcional.

${JSON_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`eyebrow\` | Linha curta acima do título |
| \`title\`, \`subtitle\` | O nome da documentação e o que ela é, em uma linha |
| \`introduction\` | Parágrafo que apresenta a documentação |
| \`command\` | Um comando mostrado pronto para copiar, com botão de copiar |
| \`motion\` | \`false\` mostra a capa sem animação de entrada (padrão \`true\`); um objeto diz como ela se move |
| \`css\` | Declarações CSS aplicadas à capa |
| \`lightCss\`, \`darkCss\` | Declarações CSS para o modo claro e o escuro, no lugar de \`css\` |
| \`actions\` | As chamadas para ação, na ordem em que aparecem (até 6) |
| \`video\` | O vídeo da capa |
| \`audio\` | O áudio da capa, abaixo das chamadas para ação |
| \`image\` | A imagem ao lado da introdução, para uma capa sem vídeo |
| \`features\` | Os destaques abaixo da introdução (até 12) |
| \`align\` | \`start\`, \`center\` ou \`end\`: como a introdução é alinhada. \`auto\` (o padrão) centraliza uma capa sem mídia e alinha ao início uma capa com mídia |
| \`mediaPosition\` | \`start\` coloca o vídeo ou a imagem antes da introdução; \`end\` (o padrão), depois |
| \`fullHeight\` | \`false\` deixa a capa da altura do que ela mostra, em vez da altura da tela (padrão \`true\`) |
| \`sideMargin\` | Espaço à esquerda e à direita da capa aberta sozinha (\`?only=home\`): \`{ "min": 20, "max": 64, "fluid": 4 }\`. \`min\` (0 a 200) e \`max\` (0 a 400) são pixels, o menor em tela estreita e o maior em tela larga; \`fluid\` (0 a 25) é a parte da largura da tela, em porcentagem, usada entre os dois. O que não é informado mantém o padrão, os valores mostrados aqui; em \`.xml\`, \`<sideMargin min="20" max="64" fluid="4"/>\`. A capa gerada com esta documentação mantém laterais mais largas: \`${COVER_SIDE_MARGIN_TEXT}\` |
| \`sections\` | As partes da capa abaixo dos destaques, na ordem em que aparecem (até 12) |
| \`navigation\` | Um link para trás e um para a frente, com a aparência dos botões anterior e próximo da documentação |

## Chamadas para ação

| Chave | O que faz |
| --- | --- |
| \`label\` | Texto da ação (obrigatório) |
| \`route\` | Id da página da documentação que a ação abre |
| \`url\` | Endereço que a ação abre (\`http\` ou \`https\`); usado no lugar de \`route\` |
| \`style\` | \`primary\` (o padrão) ou \`secondary\` |
| \`icon\` | Tag de um ícone React (\`FiBookOpen\`) |
| \`open\` | Como abre: \`direct\` mostra a página no lugar, sem carregar o site de novo, como os botões anterior e próximo da documentação (o padrão para um \`route\`); \`sameTab\` carrega o endereço na mesma aba; \`newTab\` abre uma nova aba (o padrão para um \`url\`) |
| \`newTab\` | Atalho de \`open\`: \`true\` é \`newTab\`; \`false\` é \`direct\` para um \`route\` e \`sameTab\` para um \`url\`. \`open\` vence quando os dois são escritos |
| \`css\`, \`lightCss\`, \`darkCss\` | Declarações CSS aplicadas à ação |

Uma ação tem \`route\` ou \`url\`, um dos dois. Um \`route\` mantém o idioma, a versão e o tema que o leitor está usando. Só um \`route\` abre como \`direct\`, porque um \`url\` sai da documentação. Um link \`direct\` continua sendo um link: o endereço pode ser copiado, e Ctrl ou o botão do meio abrem em outra aba.

## O vídeo

| Chave | O que faz |
| --- | --- |
| \`file\` | Caminho do vídeo, relativo à pasta da configuração |
| \`url\` | Endereço de um vídeo guardado em outro lugar (\`http\` ou \`https\`); usado no lugar de \`file\` |
| \`provider\` | A plataforma que toca o \`url\`, quando o endereço não diz qual é |
| \`title\` | Nome do vídeo para tecnologia assistiva |
| \`poster\` | Imagem mostrada antes de o vídeo tocar: um arquivo da pasta ou um endereço |
| \`captions\` | Arquivo WebVTT com as legendas: um arquivo da pasta ou um endereço |

O vídeo usa o player do navegador, e enquanto ele toca a rádio e as faixas de áudio do site ficam em pausa. No celular e em qualquer tela estreita, tocar o vídeo o abre em tela cheia. Um caminho que sai da pasta da configuração (\`../\`), um caminho absoluto e um endereço que não é \`http\` nem \`https\` são recusados, e a capa diz o que teve o problema.

Um endereço do YouTube, Vimeo, Spotify, SoundCloud, Bandcamp, Deezer, TikTok, X, LinkedIn ou Instagram é tocado pelo player dessa plataforma: a capa reconhece a plataforma pelo site do endereço, e \`provider\` a nomeia quando você prefere dizer (\`youtube\`, \`vimeo\`, \`spotify\`, \`soundcloud\`, \`bandcamp\`, \`deezer\`, \`tiktok\`, \`x\`, \`linkedin\`, \`instagram\`). Para qualquer outra plataforma, use \`provider\` com \`iframe\` e informe em \`url\` o endereço \`https\` do player dela. Uma plataforma mostra a própria capa e as próprias legendas, e o player fica isolado da página: ele não consegue tirar o leitor da documentação.

## Destaques

Cada entrada de \`features\` tem um \`title\` (obrigatório), uma \`description\` e um \`icon\`. Eles são dispostos em quantas colunas a largura permitir.

## A imagem

Uma capa sem vídeo pode mostrar uma imagem ao lado da introdução. \`image\` tem um \`file\` (um caminho na pasta da configuração) ou uma \`url\` (\`http\` ou \`https\`), um \`alt\` que diz o que a imagem mostra (obrigatório) e uma \`caption\`. Quando a capa tem vídeo e imagem, o vídeo é mostrado.

## Seções

\`sections\` é onde o resto da capa é montado: cada entrada é uma parte abaixo dos destaques, e a capa as mostra na ordem em que foram escritas. Toda seção tem um \`type\` e pode ter um \`title\`, um \`text\` (um parágrafo por linha) e o seu próprio \`css\`, \`lightCss\` e \`darkCss\`. Cada uma entra quando chega à tela.

${SECTIONS_EXAMPLE}

| \`type\` | O que a seção tem |
| --- | --- |
| \`text\` | Só o seu \`title\` e o seu \`text\` |
| \`images\` | \`images\`: até 12 imagens, cada uma com \`file\` ou \`url\`, \`alt\` (obrigatório) e \`caption\` |
| \`video\` | \`video\`: um vídeo com as mesmas chaves do vídeo da capa |
| \`audio\` | \`audio\`: um áudio com as mesmas chaves do áudio da capa |
| \`links\` | \`links\`: até 12 links, cada um com as mesmas chaves de uma chamada para ação |
| \`cards\` | \`cards\`: até 12 cartões, cada um com \`title\` (obrigatório), \`description\`, \`icon\`, \`image\`, \`alt\` e, para o cartão ser um link, \`route\` ou \`url\` com \`open\` |

A \`image\` de um cartão é um arquivo da pasta da configuração ou um endereço; sem \`alt\` ela é tratada como decoração. Uma seção sem nada certo fica de fora, e a capa diz o que teve o problema. Os outros contêineres da documentação (Markdown, diagramas, código e os demais) entram na mesma página de uma capa pelo \`pages\` da versão, que lista os blocos de uma página em ordem.

## Navegação

\`navigation\` dá à capa um link para trás e um para a frente, com a aparência dos botões anterior e próximo da documentação. Cada um abre uma página (\`route\`) ou manda o leitor para um endereço (\`url\`), então uma capa pode levar para dentro da documentação, para outra capa ou para outro site. \`previous\` e \`next\` têm as mesmas chaves de uma chamada para ação (\`label\`, \`route\` ou \`url\`, \`open\`, \`icon\`, \`css\`, \`lightCss\`, \`darkCss\`); uma navegação tem um deles ou os dois.

${NAVIGATION_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`previous\`, \`next\` | O link para trás e o link para a frente |
| \`alignment\` | \`left\`, \`center\`, \`right\` (o padrão) ou \`between\`, que manda um link para cada ponta |
| \`placement\` | \`top\` (acima da introdução), \`bottom\` (abaixo das seções, o padrão) ou \`both\` |
| \`display\` | \`icon\` (o padrão), \`text\` ou \`both\` |
| \`iconSize\` | Tamanho CSS dos ícones, como \`1.2rem\` |
| \`css\`, \`lightCss\`, \`darkCss\` | Declarações CSS aplicadas à navegação |

Um link sem \`icon\` mostra a seta do seu lado. Um link mostrado como ícone é nomeado pelo seu \`label\` para tecnologia assistiva, e a navegação é nomeada por \`homeNavigation\` do menu de idiomas.

## Áudio

\`audio\` toca um som abaixo das chamadas para ação, e uma seção do tipo \`audio\` toca um mais abaixo. Ele tem um \`file\` (um caminho na pasta da configuração) ou um \`url\`, um \`title\` para tecnologia assistiva e, como o vídeo, um \`provider\`: um endereço do Spotify, SoundCloud, Bandcamp, Deezer ou de qualquer outra plataforma acima é tocado pelo player dela, e um arquivo pelo player do navegador.

## Animação

\`motion\` é \`true\`, \`false\` ou um objeto que diz como a capa se move. Uma seção pode ter o seu próprio \`motion\`: ele parte da animação da capa e muda só o que nomeia, e \`false\` deixa aquela seção parada. A preferência do leitor por menos movimento sempre vence.

${MOTION_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`enabled\` | \`false\` desliga a animação (padrão \`true\`) |
| \`effect\` | \`rise\` (o padrão), \`fade\`, \`slide\` ou \`zoom\` |
| \`duration\` | Segundos que uma entrada dura, de 0 a 5 (padrão 0.45) |
| \`delay\` | Segundos antes da primeira entrada, de 0 a 5 (padrão 0) |
| \`stagger\` | Segundos entre uma parte e a seguinte, de 0 a 1 (padrão 0.08) |
| \`distance\` | Quanto uma parte percorre, de 0 a 200: pixels para \`rise\` e \`slide\`, porcentagem do tamanho para \`zoom\` (padrão 12) |
| \`ease\` | \`soft\` (o padrão), \`linear\`, \`easeIn\`, \`easeOut\` ou \`easeInOut\` |
| \`once\` | \`false\` faz uma seção entrar toda vez que chega à tela (padrão \`true\`) |
| \`amount\` | Quanto de uma seção está na tela quando ela entra, de 0 a 1 (padrão 0.15) |
| \`hoverLift\` | Pixels que uma chamada para ação sobe sob o ponteiro, de 0 a 20 (padrão 2) |
| \`pressScale\` | Tamanho de uma chamada para ação enquanto pressionada, de 0.5 a 1 (padrão 0.97) |

## XML

Cada chave de texto é um elemento filho ou um atributo, cada \`<action>\` é uma chamada para ação, \`<video>\` é o vídeo, \`<image>\` a imagem e cada \`<feature>\` é um destaque. Cada \`<section>\` é uma seção, e tem os seus elementos \`<image>\`, \`<video>\`, \`<link>\` ou \`<card>\`.

${XML_EXAMPLE}

${XML_SECTIONS_EXAMPLE}

${XML_NAVIGATION_EXAMPLE}

Em XML, \`<audio>\` é o áudio, \`provider\` é um atributo de \`<video>\` e de \`<audio>\`, e um elemento \`<motion>\` com atributos diz como a capa ou uma \`<section>\` se move; \`motion="false"\` continua desligando.

${XML_MOTION_EXAMPLE}

## JavaScript e TypeScript

Um arquivo \`.config.js\` ou \`.config.ts\` exporta o mesmo objeto. O arquivo é lido como dado: ele não é executado.

${MODULE_EXAMPLE}

${containerConfigPartsSection("home", "pt")}

Os textos do contêiner (\`homeIssues\`, \`homeCopyCommand\`, \`homeCommandCopied\`, \`homeVideo\`, \`homeFeatures\`, \`homeAudio\`, \`homeNavigation\`) ficam no menu de idiomas, como todo outro texto do visualizador.
`,
  es: `# Contenedor de portada

Home es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid, código y descargas. Una ruta de portada es la página de entrada de una documentación: una línea corta, un título, un subtítulo, una introducción, un comando listo para copiar, llamadas a la acción que abren una página o una dirección, un video y una fila de destacados. Todo lo que muestra viene de un archivo de configuración, así que la portada es tuya de la primera palabra al último color.

La portada tiene la altura de la pantalla y sigue el layout activo y el modo claro u oscuro. Sus partes aparecen una después de la otra, con un efecto ligero de entrada que respeta la preferencia de movimiento reducido del lector. En una página ancha la introducción y el video quedan lado a lado; en una estrecha quedan uno debajo del otro, y el video se abre en pantalla completa en cuanto empieza a reproducirse.

## Rutas

Una ruta lista una configuración por idioma del sitio en \`routesHome\`, y \`menusHeaderHome\` la pone en el menú. \`home\` tiene su lugar en \`hierarchyPage\` y \`hierarchyMenu\`, y \`?only=home\` abre la portada sola, sin nada de la documentación alrededor. Los archivos de una portada se guardan en la carpeta \`home\` de cada idioma.

${ROUTE_EXAMPLE}

Las claves de estilo del contenedor, autorización y paginación de las otras rutas también funcionan aquí. El título de la ruta se usa cuando el archivo de configuración no tiene uno.

## El archivo de configuración

El \`path\` de una ruta apunta a una configuración: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` o \`.ini\`. Todos dicen las mismas cosas, y toda clave es opcional.

${JSON_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`eyebrow\` | Línea corta encima del título |
| \`title\`, \`subtitle\` | El nombre de la documentación y qué es, en una línea |
| \`introduction\` | Párrafo que presenta la documentación |
| \`command\` | Un comando mostrado listo para copiar, con botón de copiar |
| \`motion\` | \`false\` muestra la portada sin animación de entrada (por defecto \`true\`); un objeto dice cómo se mueve |
| \`css\` | Declaraciones CSS aplicadas a la portada |
| \`lightCss\`, \`darkCss\` | Declaraciones CSS para el modo claro y el oscuro, en lugar de \`css\` |
| \`actions\` | Las llamadas a la acción, en el orden en que aparecen (hasta 6) |
| \`video\` | El video de la portada |
| \`audio\` | El audio de la portada, debajo de las llamadas a la acción |
| \`image\` | La imagen al lado de la introducción, para una portada sin video |
| \`features\` | Los destacados debajo de la introducción (hasta 12) |
| \`align\` | \`start\`, \`center\` o \`end\`: cómo se alinea la introducción. \`auto\` (el valor por defecto) centra una portada sin medios y alinea al inicio una con medios |
| \`mediaPosition\` | \`start\` pone el video o la imagen antes de la introducción; \`end\` (el valor por defecto), después |
| \`fullHeight\` | \`false\` deja la portada tan alta como lo que muestra, en vez de tan alta como la pantalla (por defecto \`true\`) |
| \`sideMargin\` | Espacio a la izquierda y a la derecha de la portada abierta sola (\`?only=home\`): \`{ "min": 20, "max": 64, "fluid": 4 }\`. \`min\` (0 a 200) y \`max\` (0 a 400) son píxeles, el menor en pantalla estrecha y el mayor en pantalla ancha; \`fluid\` (0 a 25) es la parte del ancho de la pantalla, en porcentaje, usada entre los dos. Lo que no se indica conserva su valor por defecto, los que se muestran aquí; en \`.xml\`, \`<sideMargin min="20" max="64" fluid="4"/>\`. La portada generada con esta documentación mantiene laterales más anchos: \`${COVER_SIDE_MARGIN_TEXT}\` |
| \`sections\` | Las partes de la portada debajo de los destacados, en el orden en que se muestran (hasta 12) |
| \`navigation\` | Un enlace hacia atrás y uno hacia adelante, con el aspecto de los botones anterior y siguiente de la documentación |

## Llamadas a la acción

| Clave | Qué hace |
| --- | --- |
| \`label\` | Texto de la acción (obligatorio) |
| \`route\` | Id de la página de la documentación que la acción abre |
| \`url\` | Dirección que la acción abre (\`http\` o \`https\`); se usa en lugar de \`route\` |
| \`style\` | \`primary\` (por defecto) o \`secondary\` |
| \`icon\` | Tag de un icono React (\`FiBookOpen\`) |
| \`open\` | Cómo abre: \`direct\` muestra la página en el lugar, sin cargar el sitio de nuevo, como los botones anterior y siguiente de la documentación (el valor por defecto para un \`route\`); \`sameTab\` carga la dirección en la misma pestaña; \`newTab\` abre una pestaña nueva (el valor por defecto para un \`url\`) |
| \`newTab\` | Atajo de \`open\`: \`true\` es \`newTab\`; \`false\` es \`direct\` para un \`route\` y \`sameTab\` para un \`url\`. \`open\` gana cuando se escriben los dos |
| \`css\`, \`lightCss\`, \`darkCss\` | Declaraciones CSS aplicadas a la acción |

Una acción tiene \`route\` o \`url\`, uno de los dos. Un \`route\` mantiene el idioma, la versión y el tema que el lector está usando. Solo un \`route\` abre como \`direct\`, porque un \`url\` sale de la documentación. Un enlace \`direct\` sigue siendo un enlace: su dirección se puede copiar, y Ctrl o el botón central lo abren en otra pestaña.

## El video

| Clave | Qué hace |
| --- | --- |
| \`file\` | Ruta del video, relativa a la carpeta de la configuración |
| \`url\` | Dirección de un video guardado en otro lugar (\`http\` o \`https\`); se usa en lugar de \`file\` |
| \`provider\` | La plataforma que reproduce la \`url\`, cuando la dirección no lo dice |
| \`title\` | Nombre del video para tecnología de asistencia |
| \`poster\` | Imagen mostrada antes de que el video se reproduzca: un archivo de la carpeta o una dirección |
| \`captions\` | Archivo WebVTT con los subtítulos: un archivo de la carpeta o una dirección |

El video usa el reproductor del navegador, y mientras se reproduce la radio y las pistas de audio del sitio quedan en pausa. En el móvil y en cualquier pantalla estrecha, reproducir el video lo abre en pantalla completa. Una ruta que sale de la carpeta de la configuración (\`../\`), una ruta absoluta y una dirección que no es \`http\` ni \`https\` se rechazan, y la portada dice qué tuvo el problema.

Una dirección de YouTube, Vimeo, Spotify, SoundCloud, Bandcamp, Deezer, TikTok, X, LinkedIn o Instagram se reproduce con el reproductor de esa plataforma: la portada reconoce la plataforma por el sitio de la dirección, y \`provider\` la nombra cuando prefieres decirlo (\`youtube\`, \`vimeo\`, \`spotify\`, \`soundcloud\`, \`bandcamp\`, \`deezer\`, \`tiktok\`, \`x\`, \`linkedin\`, \`instagram\`). Para cualquier otra plataforma, usa \`provider\` con \`iframe\` e indica en \`url\` la dirección \`https\` de su reproductor. Una plataforma muestra su propia carátula y sus propios subtítulos, y el reproductor queda aislado de la página: no puede sacar al lector de la documentación.

## Destacados

Cada entrada de \`features\` tiene un \`title\` (obligatorio), una \`description\` y un \`icon\`. Se disponen en tantas columnas como el ancho permita.

## La imagen

Una portada sin video puede mostrar una imagen al lado de su introducción. \`image\` tiene un \`file\` (una ruta en la carpeta de la configuración) o una \`url\` (\`http\` o \`https\`), un \`alt\` que dice lo que muestra la imagen (obligatorio) y una \`caption\`. Cuando la portada tiene video e imagen, se muestra el video.

## Secciones

\`sections\` es donde se arma el resto de la portada: cada entrada es una parte debajo de los destacados, y la portada las muestra en el orden en que están escritas. Toda sección tiene un \`type\` y puede tener un \`title\`, un \`text\` (un párrafo por línea) y su propio \`css\`, \`lightCss\` y \`darkCss\`. Cada una entra cuando llega a la pantalla.

${SECTIONS_EXAMPLE}

| \`type\` | Lo que tiene la sección |
| --- | --- |
| \`text\` | Solo su \`title\` y su \`text\` |
| \`images\` | \`images\`: hasta 12 imágenes, cada una con \`file\` o \`url\`, \`alt\` (obligatorio) y \`caption\` |
| \`video\` | \`video\`: un video con las mismas claves que el video de la portada |
| \`audio\` | \`audio\`: un audio con las mismas claves que el audio de la portada |
| \`links\` | \`links\`: hasta 12 enlaces, cada uno con las mismas claves que una llamada a la acción |
| \`cards\` | \`cards\`: hasta 12 tarjetas, cada una con \`title\` (obligatorio), \`description\`, \`icon\`, \`image\`, \`alt\` y, para que la tarjeta sea un enlace, \`route\` o \`url\` con \`open\` |

La \`image\` de una tarjeta es un archivo de la carpeta de la configuración o una dirección; sin \`alt\` se trata como decoración. Una sección sin nada correcto queda fuera, y la portada dice qué tuvo el problema. Los otros contenedores de la documentación (Markdown, diagramas, código y los demás) se suman a una portada en la misma página con \`pages\` de la versión, que lista los bloques de una página en orden.

## Navegación

\`navigation\` da a la portada un enlace hacia atrás y uno hacia adelante, con el aspecto de los botones anterior y siguiente de la documentación. Cada uno abre una página (\`route\`) o envía al lector a una dirección (\`url\`), así que una portada puede llevar dentro de la documentación, a otra portada o a otro sitio. \`previous\` y \`next\` tienen las mismas claves que una llamada a la acción (\`label\`, \`route\` o \`url\`, \`open\`, \`icon\`, \`css\`, \`lightCss\`, \`darkCss\`); una navegación tiene uno de ellos o los dos.

${NAVIGATION_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`previous\`, \`next\` | El enlace hacia atrás y el enlace hacia adelante |
| \`alignment\` | \`left\`, \`center\`, \`right\` (el valor por defecto) o \`between\`, que envía un enlace a cada extremo |
| \`placement\` | \`top\` (encima de la introducción), \`bottom\` (debajo de las secciones, el valor por defecto) o \`both\` |
| \`display\` | \`icon\` (el valor por defecto), \`text\` o \`both\` |
| \`iconSize\` | Tamaño CSS de los iconos, como \`1.2rem\` |
| \`css\`, \`lightCss\`, \`darkCss\` | Declaraciones CSS aplicadas a la navegación |

Un enlace sin \`icon\` muestra la flecha de su lado. Un enlace mostrado como icono se nombra por su \`label\` para la tecnología de asistencia, y la navegación se nombra con \`homeNavigation\` del menú de idiomas.

## Audio

\`audio\` reproduce un sonido debajo de las llamadas a la acción, y una sección de tipo \`audio\` reproduce uno más abajo. Tiene un \`file\` (una ruta en la carpeta de la configuración) o una \`url\`, un \`title\` para la tecnología de asistencia y, como el video, un \`provider\`: una dirección de Spotify, SoundCloud, Bandcamp, Deezer o de cualquier otra plataforma de arriba se reproduce con su reproductor, y un archivo con el reproductor del navegador.

## Animación

\`motion\` es \`true\`, \`false\` o un objeto que dice cómo se mueve la portada. Una sección puede tener su propio \`motion\`: parte de la animación de la portada y cambia solo lo que nombra, y \`false\` deja esa sección quieta. La preferencia del lector por menos movimiento siempre gana.

${MOTION_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`enabled\` | \`false\` apaga la animación (por defecto \`true\`) |
| \`effect\` | \`rise\` (el valor por defecto), \`fade\`, \`slide\` o \`zoom\` |
| \`duration\` | Segundos que dura una entrada, de 0 a 5 (por defecto 0.45) |
| \`delay\` | Segundos antes de la primera entrada, de 0 a 5 (por defecto 0) |
| \`stagger\` | Segundos entre una parte y la siguiente, de 0 a 1 (por defecto 0.08) |
| \`distance\` | Cuánto recorre una parte, de 0 a 200: píxeles para \`rise\` y \`slide\`, porcentaje de su tamaño para \`zoom\` (por defecto 12) |
| \`ease\` | \`soft\` (el valor por defecto), \`linear\`, \`easeIn\`, \`easeOut\` o \`easeInOut\` |
| \`once\` | \`false\` hace que una sección entre cada vez que llega a la pantalla (por defecto \`true\`) |
| \`amount\` | Cuánto de una sección está en la pantalla cuando entra, de 0 a 1 (por defecto 0.15) |
| \`hoverLift\` | Píxeles que sube una llamada a la acción bajo el puntero, de 0 a 20 (por defecto 2) |
| \`pressScale\` | Tamaño de una llamada a la acción mientras se pulsa, de 0.5 a 1 (por defecto 0.97) |

## XML

Cada clave de texto es un elemento hijo o un atributo, cada \`<action>\` es una llamada a la acción, \`<video>\` es el video, \`<image>\` la imagen y cada \`<feature>\` es un destacado. Cada \`<section>\` es una sección, y tiene sus elementos \`<image>\`, \`<video>\`, \`<link>\` o \`<card>\`.

${XML_EXAMPLE}

${XML_SECTIONS_EXAMPLE}

${XML_NAVIGATION_EXAMPLE}

En XML, \`<audio>\` es el audio, \`provider\` es un atributo de \`<video>\` y de \`<audio>\`, y un elemento \`<motion>\` con atributos dice cómo se mueve la portada o una \`<section>\`; \`motion="false"\` sigue apagándola.

${XML_MOTION_EXAMPLE}

## JavaScript y TypeScript

Un archivo \`.config.js\` o \`.config.ts\` exporta el mismo objeto. El archivo se lee como dato: no se ejecuta.

${MODULE_EXAMPLE}

${containerConfigPartsSection("home", "es")}

Los textos del contenedor (\`homeIssues\`, \`homeCopyCommand\`, \`homeCommandCopied\`, \`homeVideo\`, \`homeFeatures\`, \`homeAudio\`, \`homeNavigation\`) están en el menú de idiomas, como todo otro texto del visor.
`,
};
