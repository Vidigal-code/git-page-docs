/**
 * Guide page of the links container, in every language of the generated
 * documentation: routes, the configuration file in each of its formats, where
 * each link opens and the button of each link.
 */

import { containerConfigPartsSection } from "./container-config-parts.mjs";

const FENCE = "```";

const ROUTE_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9, "links": 10 },',
  '  "routesLinks": [',
  "    {",
  '      "id": 110,',
  '      "path": { "en": "docs/en/links/links.json", "pt": "docs/pt/links/links.json" },',
  '      "title": { "en": "Useful links", "pt": "Links úteis" },',
  '      "titleIsVisible": true',
  "    }",
  "  ],",
  '  "menusHeaderLinks": [',
  '    { "id": 110, "en": { "title": "Links", "pathClick": "page:110" }, "pt": { "title": "Links", "pathClick": "page:110" } }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const JSON_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "title": "Useful links",',
  '  "description": "Where to go from here.",',
  '  "columns": 2,',
  '  "target": "newTab",',
  '  "button": { "label": "Open", "icon": "FiExternalLink", "iconVisible": true, "width": "full" },',
  '  "items": [',
  '    { "title": "Repository", "description": "The source code.", "url": "https://github.com/me/project" },',
  '    { "title": "API reference", "url": "https://api.example.com/docs", "target": "sameTab",',
  '      "button": { "label": "Go to the API", "icon": "FiArrowRight", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const XML_EXAMPLE = [
  `${FENCE}xml`,
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<links columns="2" target="newTab">',
  "  <title>Useful links</title>",
  "  <description>Where to go from here.</description>",
  '  <button label="Open" icon="FiExternalLink" iconVisible="true" width="full"/>',
  '  <item url="https://github.com/me/project">',
  "    <title>Repository</title>",
  "    <description>The source code.</description>",
  "  </item>",
  '  <item url="https://api.example.com/docs" target="sameTab">',
  "    <title>API reference</title>",
  '    <button label="Go to the API" icon="FiArrowRight"/>',
  "  </item>",
  "</links>",
  FENCE,
].join("\n");

const MODULE_EXAMPLE = [
  `${FENCE}ts`,
  "const config = {",
  '  title: "Useful links",',
  '  target: "newTab",',
  "  items: [",
  '    { title: "Repository", url: "https://github.com/me/project" },',
  '    { title: "API reference", url: "https://api.example.com/docs", target: "sameTab" },',
  "  ],",
  "};",
  "",
  "export default config;",
  FENCE,
].join("\n");

export const LINKS_DOCS = {
  en: `# Links container

Links is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid, code, downloads and the cover. A links route shows a title, a description and one card for each link: what the link is, its address and a button that follows it. Each link opens in a new tab or in place of the documentation, as its configuration says.

The container follows the active layout and its light or dark mode, and it behaves on every screen as the downloads container does. On a wide page the cards sit side by side, and the cards of a row that is not full grow to fill it. On a narrow screen each card takes the whole width, one under the other, and the links are shown a page at a time, with buttons to move between the pages.

To show a page of another site inside the documentation, in place of a link to it, use an HTML route with \`url\`.

## Routes

A route lists one configuration per language of the site under \`routesLinks\`, and \`menusHeaderLinks\` puts it in the menu. \`links\` takes its place in \`hierarchyPage\` and \`hierarchyMenu\`, and \`?only=links\` opens the container on its own. The files of a version are kept in the \`links\` folder of each language.

${ROUTE_EXAMPLE}

The title, description, container style, authorization, pagination and fullscreen keys of the other routes work here too. When the route has no title or description, the ones of the configuration file are used.

## The configuration file

The \`path\` of a route names a configuration: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` or \`.ini\`. All of them say the same things.

${JSON_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`title\`, \`description\` | Text above the cards, used when the route does not set its own |
| \`columns\` | Most cards in one row on a wide screen, from 1 to 4. When absent, the number of links decides: 2 for 2 to 4 links, 3 for 5 to 9, 4 beyond |
| \`pageSize\` | Most cards shown at once on a narrow screen (default 4); the others are on the next pages |
| \`target\` | Where every link opens: \`newTab\` (the default) or \`sameTab\`; each link changes it when it needs |
| \`button\` | The button of every link; each link changes what it needs |
| \`items\` | The links, in the order they are shown (up to 100) |

Each link of \`items\`:

| Key | What it does |
| --- | --- |
| \`title\`, \`description\` | What is said about the link |
| \`url\` | Address the link leads to (\`http\` or \`https\`) |
| \`target\` | \`newTab\` opens the address in a new tab and keeps the documentation open; \`sameTab\` opens it in place of the documentation |
| \`button\` | The button of this link |

A link needs its \`url\`. An address that is not \`http\` or \`https\` is refused, and the container says which link had the problem.

## The button

| Key | What it does |
| --- | --- |
| \`label\` | Text of the button; the text of the language menu when absent |
| \`icon\` | Tag of a React icon (\`FiExternalLink\`, \`FiArrowRight\`) |
| \`iconVisible\` | \`false\` hides the icon |
| \`width\` | \`full\` (as wide as the card, the default) or \`auto\` (as wide as its text) |
| \`css\` | CSS declarations applied to the button |
| \`lightCss\`, \`darkCss\` | CSS declarations for the light and the dark mode, in place of \`css\` |

## XML

Every text key is a child element or an attribute, \`<button>\` holds the button of all links or of one, and each \`<item>\` is one link.

${XML_EXAMPLE}

## JavaScript and TypeScript

A \`.config.js\` or \`.config.ts\` file exports the same object. It is read as data, never run.

${MODULE_EXAMPLE}

${containerConfigPartsSection("links", "en")}
`,
  pt: `# Contêiner de links

Links é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid, código, downloads e a capa. Uma rota de links mostra um título, uma descrição e um card para cada link: o que é o link, o seu endereço e um botão que o abre. Cada link abre em uma nova aba ou no lugar da documentação, conforme a sua configuração.

O contêiner segue o layout ativo e o seu modo claro ou escuro, e se comporta em cada tela como o contêiner de downloads. Em uma página larga os cards ficam lado a lado, e os cards de uma linha incompleta crescem para preenchê-la. Em uma tela estreita cada card ocupa toda a largura, um embaixo do outro, e os links aparecem uma página por vez, com botões para trocar de página.

Para mostrar uma página de outro site dentro da documentação, em vez de um link para ela, use uma rota HTML com \`url\`.

## Rotas

Uma rota lista uma configuração por idioma do site em \`routesLinks\`, e \`menusHeaderLinks\` a coloca no menu. \`links\` tem o seu lugar em \`hierarchyPage\` e \`hierarchyMenu\`, e \`?only=links\` abre o contêiner sozinho. Os arquivos de uma versão ficam na pasta \`links\` de cada idioma.

${ROUTE_EXAMPLE}

As chaves de título, descrição, estilo do contêiner, autorização, paginação e tela cheia das outras rotas também valem aqui. Quando a rota não tem título ou descrição, valem os do arquivo de configuração.

## O arquivo de configuração

O \`path\` de uma rota indica uma configuração: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` ou \`.ini\`. Todos dizem as mesmas coisas.

${JSON_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`title\`, \`description\` | Texto acima dos cards, usado quando a rota não define o seu |
| \`columns\` | Máximo de cards em uma linha em tela larga, de 1 a 4. Quando ausente, o número de links decide: 2 para 2 a 4 links, 3 para 5 a 9, 4 acima disso |
| \`pageSize\` | Máximo de cards mostrados de uma vez em tela estreita (padrão 4); os outros ficam nas páginas seguintes |
| \`target\` | Onde todos os links abrem: \`newTab\` (o padrão) ou \`sameTab\`; cada link muda quando precisa |
| \`button\` | O botão de todos os links; cada link muda o que precisa |
| \`items\` | Os links, na ordem em que aparecem (até 100) |

Cada link de \`items\`:

| Chave | O que faz |
| --- | --- |
| \`title\`, \`description\` | O que se diz sobre o link |
| \`url\` | Endereço para onde o link leva (\`http\` ou \`https\`) |
| \`target\` | \`newTab\` abre o endereço em uma nova aba e mantém a documentação aberta; \`sameTab\` abre no lugar da documentação |
| \`button\` | O botão deste link |

Um link precisa do seu \`url\`. Um endereço que não seja \`http\` ou \`https\` é recusado, e o contêiner diz qual link teve o problema.

## O botão

| Chave | O que faz |
| --- | --- |
| \`label\` | Texto do botão; o texto do menu de idiomas quando ausente |
| \`icon\` | Tag de um ícone React (\`FiExternalLink\`, \`FiArrowRight\`) |
| \`iconVisible\` | \`false\` esconde o ícone |
| \`width\` | \`full\` (da largura do card, o padrão) ou \`auto\` (da largura do texto) |
| \`css\` | Declarações CSS aplicadas ao botão |
| \`lightCss\`, \`darkCss\` | Declarações CSS para o modo claro e o escuro, no lugar de \`css\` |

## XML

Toda chave de texto é um elemento filho ou um atributo, \`<button>\` guarda o botão de todos os links ou de um só, e cada \`<item>\` é um link.

${XML_EXAMPLE}

## JavaScript e TypeScript

Um arquivo \`.config.js\` ou \`.config.ts\` exporta o mesmo objeto. Ele é lido como dado, nunca executado.

${MODULE_EXAMPLE}

${containerConfigPartsSection("links", "pt")}
`,
  es: `# Contenedor de enlaces

Enlaces es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid, código, descargas y la portada. Una ruta de enlaces muestra un título, una descripción y una tarjeta por cada enlace: qué es el enlace, su dirección y un botón que lo abre. Cada enlace se abre en una pestaña nueva o en lugar de la documentación, según su configuración.

El contenedor sigue el layout activo y su modo claro u oscuro, y se comporta en cada pantalla como el contenedor de descargas. En una página ancha las tarjetas quedan lado a lado, y las tarjetas de una fila incompleta crecen para llenarla. En una pantalla estrecha cada tarjeta ocupa todo el ancho, una debajo de la otra, y los enlaces se muestran una página a la vez, con botones para cambiar de página.

Para mostrar una página de otro sitio dentro de la documentación, en vez de un enlace a ella, usa una ruta HTML con \`url\`.

## Rutas

Una ruta lista una configuración por idioma del sitio en \`routesLinks\`, y \`menusHeaderLinks\` la pone en el menú. \`links\` tiene su lugar en \`hierarchyPage\` y \`hierarchyMenu\`, y \`?only=links\` abre el contenedor solo. Los archivos de una versión se guardan en la carpeta \`links\` de cada idioma.

${ROUTE_EXAMPLE}

Las claves de título, descripción, estilo del contenedor, autorización, paginación y pantalla completa de las otras rutas también valen aquí. Cuando la ruta no tiene título o descripción, valen los del archivo de configuración.

## El archivo de configuración

El \`path\` de una ruta indica una configuración: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` o \`.ini\`. Todos dicen lo mismo.

${JSON_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`title\`, \`description\` | Texto encima de las tarjetas, usado cuando la ruta no define el suyo |
| \`columns\` | Máximo de tarjetas en una fila en pantalla ancha, de 1 a 4. Cuando falta, el número de enlaces decide: 2 para 2 a 4 enlaces, 3 para 5 a 9, 4 por encima |
| \`pageSize\` | Máximo de tarjetas mostradas a la vez en pantalla estrecha (por defecto 4); las otras quedan en las páginas siguientes |
| \`target\` | Dónde se abren todos los enlaces: \`newTab\` (el valor por defecto) o \`sameTab\`; cada enlace lo cambia cuando lo necesita |
| \`button\` | El botón de todos los enlaces; cada enlace cambia lo que necesita |
| \`items\` | Los enlaces, en el orden en que se muestran (hasta 100) |

Cada enlace de \`items\`:

| Clave | Qué hace |
| --- | --- |
| \`title\`, \`description\` | Lo que se dice del enlace |
| \`url\` | Dirección a la que lleva el enlace (\`http\` o \`https\`) |
| \`target\` | \`newTab\` abre la dirección en una pestaña nueva y mantiene la documentación abierta; \`sameTab\` la abre en lugar de la documentación |
| \`button\` | El botón de este enlace |

Un enlace necesita su \`url\`. Una dirección que no sea \`http\` o \`https\` se rechaza, y el contenedor dice qué enlace tuvo el problema.

## El botón

| Clave | Qué hace |
| --- | --- |
| \`label\` | Texto del botón; el texto del menú de idiomas cuando falta |
| \`icon\` | Tag de un icono React (\`FiExternalLink\`, \`FiArrowRight\`) |
| \`iconVisible\` | \`false\` oculta el icono |
| \`width\` | \`full\` (del ancho de la tarjeta, el valor por defecto) o \`auto\` (del ancho de su texto) |
| \`css\` | Declaraciones CSS aplicadas al botón |
| \`lightCss\`, \`darkCss\` | Declaraciones CSS para el modo claro y el oscuro, en lugar de \`css\` |

## XML

Toda clave de texto es un elemento hijo o un atributo, \`<button>\` guarda el botón de todos los enlaces o de uno solo, y cada \`<item>\` es un enlace.

${XML_EXAMPLE}

## JavaScript y TypeScript

Un archivo \`.config.js\` o \`.config.ts\` exporta el mismo objeto. Se lee como dato, nunca se ejecuta.

${MODULE_EXAMPLE}

${containerConfigPartsSection("links", "es")}
`,
};
