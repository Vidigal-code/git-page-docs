/**
 * Guide page of the downloads container, in every language of the generated
 * documentation: routes, the configuration file in each of its formats and the
 * button of each file.
 */

import { containerConfigPartsSection } from "./container-config-parts.mjs";

const FENCE = "```";

const ROUTE_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8 },',
  '  "routesDownloads": [',
  "    {",
  '      "id": 90,',
  '      "path": { "en": "docs/en/downloads/downloads.json", "pt": "docs/pt/downloads/downloads.json" },',
  '      "title": { "en": "Files to download", "pt": "Arquivos para baixar" },',
  '      "titleIsVisible": true',
  "    }",
  "  ],",
  '  "menusHeaderDownloads": [',
  '    { "id": 90, "en": { "title": "Downloads", "pathClick": "page:90" }, "pt": { "title": "Downloads", "pathClick": "page:90" } }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const JSON_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "title": "Files to download",',
  '  "description": "Everything you need to start.",',
  '  "columns": 2,',
  '  "button": { "label": "Download", "icon": "FiDownload", "iconVisible": true, "width": "full" },',
  '  "items": [',
  '    { "title": "First steps", "description": "A short text.", "size": "1 KB", "file": "getting-started.txt" },',
  '    { "title": "Starter kit", "file": "files/starter-kit.zip", "fileName": "my-kit.zip",',
  '      "button": { "label": "Download the kit", "icon": "FiPackage", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } },',
  '    { "title": "Picture", "file": "logo.png" },',
  '    { "title": "From another site", "url": "https://example.com/files/manual.rar" }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const XML_EXAMPLE = [
  `${FENCE}xml`,
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<downloads columns="2">',
  "  <title>Files to download</title>",
  "  <description>Everything you need to start.</description>",
  '  <button label="Download" icon="FiDownload" iconVisible="true" width="full"/>',
  '  <item file="getting-started.txt" size="1 KB">',
  "    <title>First steps</title>",
  "    <description>A short text.</description>",
  "  </item>",
  '  <item file="files/starter-kit.zip" fileName="my-kit.zip">',
  "    <title>Starter kit</title>",
  '    <button label="Download the kit" icon="FiPackage"/>',
  "  </item>",
  "</downloads>",
  FENCE,
].join("\n");

const MODULE_EXAMPLE = [
  `${FENCE}ts`,
  "const config = {",
  '  title: "Files to download",',
  "  columns: 2,",
  "  items: [",
  '    { title: "First steps", file: "getting-started.txt" },',
  '    { title: "Starter kit", file: "files/starter-kit.zip" },',
  "  ],",
  "};",
  "",
  "export default config;",
  FENCE,
].join("\n");

export const DOWNLOADS_DOCS = {
  en: `# Downloads container

Downloads is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid and code. A downloads route shows a title, a description and one card for each file: what the file is, its name, its size and a button that saves it. A route may list one file or many.

A file can have any format: \`.txt\`, \`.zip\`, \`.rar\`, \`.png\`, \`.pdf\`, \`.csv\`, an installer, anything a browser can save. The container follows the active layout and its light or dark mode. On a wide page the cards sit side by side, and the cards of a row that is not full grow to fill it: three files are two above and one below, as wide as both. On a narrow screen or a phone they stand one under the other, centered, each with a button as wide as the card, four to a page.

## Routes

A route lists one configuration per language of the site under \`routesDownloads\`, and \`menusHeaderDownloads\` puts it in the menu. \`downloads\` takes its place in \`hierarchyPage\` and \`hierarchyMenu\`, and \`?only=downloads\` opens the container on its own. The files of a version are kept in the \`downloads\` folder of each language: \`docs/versions/<version>/<language>/downloads/\`.

${ROUTE_EXAMPLE}

The title, description, container style, authorization, pagination and fullscreen keys of the other routes work here too. When the route has no title or description, the ones of the configuration file are used.

## The configuration file

The \`path\` of a route names a configuration: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` or \`.ini\`. All of them say the same things.

${JSON_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`title\`, \`description\` | Text above the cards, used when the route does not set its own |
| \`columns\` | Most cards in one row on a wide screen, from 1 to 4. When absent, the number of files decides: 2 for 2 to 4 files, 3 for 5 to 9, 4 beyond |
| \`pageSize\` | Most cards shown at once on a narrow screen (default 4); the others are on the next pages, with buttons to move between them |
| \`button\` | The button of every file; each file changes what it needs |
| \`items\` | The files, in the order they are shown (up to 100) |

Each file of \`items\`:

| Key | What it does |
| --- | --- |
| \`title\`, \`description\` | What is said about the file |
| \`file\` | Path of the file, relative to the folder of the configuration; subfolders are allowed |
| \`url\` | Address of a file kept somewhere else (\`http\` or \`https\`); used in place of \`file\` |
| \`fileName\` | Name the file is saved with; the name of the file when absent |
| \`size\` | Size shown beside the name, as you write it (\`2 MB\`) |
| \`button\` | The button of this file |

A file has \`file\` or \`url\`, one of the two. A path that leaves the folder of the configuration (\`../\`), an absolute path and an address that is not \`http\` or \`https\` are refused, and the container says which file had the problem.

## The button

| Key | What it does |
| --- | --- |
| \`label\` | Text of the button; the text of the language menu when absent |
| \`icon\` | Tag of a React icon (\`FiDownload\`, \`FiPackage\`) |
| \`iconVisible\` | \`false\` hides the icon |
| \`width\` | \`full\` (as wide as the card, the default) or \`auto\` (as wide as its text) |
| \`css\` | CSS declarations applied to the button |
| \`lightCss\`, \`darkCss\` | CSS declarations for the light and the dark mode, in place of \`css\` |

## XML

Every text key is a child element or an attribute, \`<button>\` holds the button of all files or of one, and each \`<item>\` is one file.

${XML_EXAMPLE}

## JavaScript and TypeScript

A \`.config.js\` or \`.config.ts\` file exports the same object. The file is read as data: it is not run.

${MODULE_EXAMPLE}

${containerConfigPartsSection("downloads", "en")}

## How a file is saved

The button fetches the file and hands it to the browser with its name, so a text or a picture is saved instead of being opened. When the file is on another site that does not allow this, it is opened in a new tab and the container says so.

The texts of the container (\`downloadsDownload\`, \`downloadsDownloading\`, \`downloadsFailed\`, \`downloadsEmpty\`, \`downloadsIssues\`, \`downloadsPages\`, \`downloadsPage\`, \`downloadsPreviousPage\`, \`downloadsNextPage\`) are in the language menu, like every other text of the site.
`,
  pt: `# Contêiner de downloads

Downloads é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF, Mermaid e código. Uma rota de downloads mostra um título, uma descrição e um cartão para cada arquivo: o que é o arquivo, o nome, o tamanho e um botão que o salva. Uma rota pode listar um arquivo ou vários.

O arquivo pode ter qualquer formato: \`.txt\`, \`.zip\`, \`.rar\`, \`.png\`, \`.pdf\`, \`.csv\`, um instalador, tudo o que um navegador consegue salvar. O contêiner segue o layout ativo e o modo claro ou escuro. Em uma página larga os cartões ficam lado a lado, e os cartões de uma linha incompleta crescem para preenchê-la: três arquivos ficam dois em cima e um embaixo, da largura dos dois. Em uma tela menor ou no celular ficam um embaixo do outro, centralizados, cada um com um botão da largura do cartão, quatro por página.

## Rotas

Uma rota lista uma configuração por idioma do site em \`routesDownloads\`, e \`menusHeaderDownloads\` a coloca no menu. \`downloads\` tem o seu lugar em \`hierarchyPage\` e \`hierarchyMenu\`, e \`?only=downloads\` abre o contêiner sozinho. Os arquivos de uma versão ficam na pasta \`downloads\` de cada idioma: \`docs/versions/<versão>/<idioma>/downloads/\`.

${ROUTE_EXAMPLE}

As chaves de título, descrição, estilo do contêiner, autorização, paginação e tela cheia das outras rotas também funcionam aqui. Quando a rota não tem título ou descrição, são usados os do arquivo de configuração.

## O arquivo de configuração

O \`path\` de uma rota aponta para uma configuração: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` ou \`.ini\`. Todos dizem as mesmas coisas.

${JSON_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`title\`, \`description\` | Texto acima dos cartões, usado quando a rota não define o seu |
| \`columns\` | Máximo de cartões em uma linha em tela larga, de 1 a 4. Quando ausente, o número de arquivos decide: 2 para 2 a 4 arquivos, 3 para 5 a 9, 4 acima disso |
| \`pageSize\` | Máximo de cartões mostrados de uma vez em tela estreita (padrão 4); os outros ficam nas páginas seguintes, com botões para trocar de página |
| \`button\` | O botão de todos os arquivos; cada arquivo muda o que precisa |
| \`items\` | Os arquivos, na ordem em que aparecem (até 100) |

Cada arquivo de \`items\`:

| Chave | O que faz |
| --- | --- |
| \`title\`, \`description\` | O que se diz sobre o arquivo |
| \`file\` | Caminho do arquivo, relativo à pasta da configuração; subpastas são permitidas |
| \`url\` | Endereço de um arquivo guardado em outro lugar (\`http\` ou \`https\`); usado no lugar de \`file\` |
| \`fileName\` | Nome com que o arquivo é salvo; o nome do arquivo quando ausente |
| \`size\` | Tamanho mostrado ao lado do nome, como você escrever (\`2 MB\`) |
| \`button\` | O botão deste arquivo |

Um arquivo tem \`file\` ou \`url\`, um dos dois. Um caminho que sai da pasta da configuração (\`../\`), um caminho absoluto e um endereço que não é \`http\` nem \`https\` são recusados, e o contêiner diz qual arquivo teve o problema.

## O botão

| Chave | O que faz |
| --- | --- |
| \`label\` | Texto do botão; o texto do menu de idiomas quando ausente |
| \`icon\` | Tag de um ícone React (\`FiDownload\`, \`FiPackage\`) |
| \`iconVisible\` | \`false\` esconde o ícone |
| \`width\` | \`full\` (da largura do cartão, o padrão) ou \`auto\` (da largura do texto) |
| \`css\` | Declarações CSS aplicadas ao botão |
| \`lightCss\`, \`darkCss\` | Declarações CSS para o modo claro e o escuro, no lugar de \`css\` |

## XML

Cada chave de texto é um elemento filho ou um atributo, \`<button>\` guarda o botão de todos os arquivos ou de um, e cada \`<item>\` é um arquivo.

${XML_EXAMPLE}

## JavaScript e TypeScript

Um arquivo \`.config.js\` ou \`.config.ts\` exporta o mesmo objeto. O arquivo é lido como dado: ele não é executado.

${MODULE_EXAMPLE}

${containerConfigPartsSection("downloads", "pt")}

## Como um arquivo é salvo

O botão busca o arquivo e o entrega ao navegador com o seu nome, de modo que um texto ou uma imagem é salvo em vez de ser aberto. Quando o arquivo está em outro site que não permite isso, ele é aberto em uma nova aba e o contêiner avisa.

Os textos do contêiner (\`downloadsDownload\`, \`downloadsDownloading\`, \`downloadsFailed\`, \`downloadsEmpty\`, \`downloadsIssues\`, \`downloadsPages\`, \`downloadsPage\`, \`downloadsPreviousPage\`, \`downloadsNextPage\`) ficam no menu de idiomas, como todos os outros textos do site.
`,
  es: `# Contenedor de descargas

Descargas es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF, Mermaid y código. Una ruta de descargas muestra un título, una descripción y una tarjeta para cada archivo: qué es el archivo, su nombre, su tamaño y un botón que lo guarda. Una ruta puede listar un archivo o varios.

El archivo puede tener cualquier formato: \`.txt\`, \`.zip\`, \`.rar\`, \`.png\`, \`.pdf\`, \`.csv\`, un instalador, todo lo que un navegador puede guardar. El contenedor sigue el layout activo y el modo claro u oscuro. En una página ancha las tarjetas quedan lado a lado, y las tarjetas de una fila incompleta crecen para llenarla: tres archivos quedan dos arriba y uno abajo, del ancho de los dos. En una pantalla pequeña o en el móvil quedan una debajo de la otra, centradas, cada una con un botón del ancho de la tarjeta, cuatro por página.

## Rutas

Una ruta lista una configuración por idioma del sitio en \`routesDownloads\`, y \`menusHeaderDownloads\` la pone en el menú. \`downloads\` tiene su lugar en \`hierarchyPage\` y \`hierarchyMenu\`, y \`?only=downloads\` abre el contenedor solo. Los archivos de una versión se guardan en la carpeta \`downloads\` de cada idioma: \`docs/versions/<versión>/<idioma>/downloads/\`.

${ROUTE_EXAMPLE}

Las claves de título, descripción, estilo del contenedor, autorización, paginación y pantalla completa de las otras rutas también funcionan aquí. Cuando la ruta no tiene título o descripción, se usan los del archivo de configuración.

## El archivo de configuración

El \`path\` de una ruta apunta a una configuración: \`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\` o \`.ini\`. Todos dicen lo mismo.

${JSON_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`title\`, \`description\` | Texto encima de las tarjetas, usado cuando la ruta no define el suyo |
| \`columns\` | Máximo de tarjetas en una fila en pantalla ancha, de 1 a 4. Cuando falta, el número de archivos decide: 2 para 2 a 4 archivos, 3 para 5 a 9, 4 a partir de ahí |
| \`pageSize\` | Máximo de tarjetas mostradas a la vez en pantalla estrecha (por defecto 4); las demás quedan en las páginas siguientes, con botones para cambiar de página |
| \`button\` | El botón de todos los archivos; cada archivo cambia lo que necesita |
| \`items\` | Los archivos, en el orden en que aparecen (hasta 100) |

Cada archivo de \`items\`:

| Clave | Qué hace |
| --- | --- |
| \`title\`, \`description\` | Lo que se dice del archivo |
| \`file\` | Ruta del archivo, relativa a la carpeta de la configuración; se permiten subcarpetas |
| \`url\` | Dirección de un archivo guardado en otro lugar (\`http\` o \`https\`); se usa en lugar de \`file\` |
| \`fileName\` | Nombre con el que se guarda el archivo; el nombre del archivo cuando falta |
| \`size\` | Tamaño mostrado junto al nombre, como lo escribas (\`2 MB\`) |
| \`button\` | El botón de este archivo |

Un archivo tiene \`file\` o \`url\`, uno de los dos. Una ruta que sale de la carpeta de la configuración (\`../\`), una ruta absoluta y una dirección que no es \`http\` ni \`https\` se rechazan, y el contenedor dice qué archivo tuvo el problema.

## El botón

| Clave | Qué hace |
| --- | --- |
| \`label\` | Texto del botón; el texto del menú de idiomas cuando falta |
| \`icon\` | Etiqueta de un icono React (\`FiDownload\`, \`FiPackage\`) |
| \`iconVisible\` | \`false\` oculta el icono |
| \`width\` | \`full\` (del ancho de la tarjeta, por defecto) o \`auto\` (del ancho del texto) |
| \`css\` | Declaraciones CSS aplicadas al botón |
| \`lightCss\`, \`darkCss\` | Declaraciones CSS para el modo claro y el oscuro, en lugar de \`css\` |

## XML

Cada clave de texto es un elemento hijo o un atributo, \`<button>\` guarda el botón de todos los archivos o de uno, y cada \`<item>\` es un archivo.

${XML_EXAMPLE}

## JavaScript y TypeScript

Un archivo \`.config.js\` o \`.config.ts\` exporta el mismo objeto. El archivo se lee como dato: no se ejecuta.

${MODULE_EXAMPLE}

${containerConfigPartsSection("downloads", "es")}

## Cómo se guarda un archivo

El botón obtiene el archivo y lo entrega al navegador con su nombre, de modo que un texto o una imagen se guarda en lugar de abrirse. Cuando el archivo está en otro sitio que no lo permite, se abre en una pestaña nueva y el contenedor lo avisa.

Los textos del contenedor (\`downloadsDownload\`, \`downloadsDownloading\`, \`downloadsFailed\`, \`downloadsEmpty\`, \`downloadsIssues\`, \`downloadsPages\`, \`downloadsPage\`, \`downloadsPreviousPage\`, \`downloadsNextPage\`) están en el menú de idiomas, como todos los demás textos del sitio.
`,
};
