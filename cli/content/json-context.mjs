import { DEFAULT_JSON_CONTEXT_SETTINGS, JSON_CONTEXT_DIRECTORY } from "@gitpagedocs/tools/json-context";

const { fileName, versions, indent, maxFileCharacters, view, include, contentTypes } = DEFAULT_JSON_CONTEXT_SETTINGS;
const FILE_PATH = `gitpagedocs/docs/versions/<version>/<language>/${JSON_CONTEXT_DIRECTORY}/${fileName}`;
const SITE_ADDRESS = `https://<owner>.github.io/<repo>/?lang=pt&jsoncontext=${fileName}`;
const VIEWER_ADDRESS = `https://vidigal-code.github.io/git-page-docs/<owner>/<repo>?menu=en&id=1&jsoncontext=${fileName}`;

const SETTINGS_EXAMPLE = JSON.stringify({
    site: {
        jsonContext: {
            fileName: "ai-context.json",
            versions: "all",
            include: { layouts: false },
            contentTypes: ["md", "video", "audio", "downloads"],
        },
    },
}, null, 2);

const DOCUMENT_EXAMPLE = JSON.stringify({
    format: "gitpagedocs-json-context",
    formatVersion: 1,
    language: "en",
    version: "1.0.0",
    site: { name: "Engine", address: "https://ada.github.io/engine/", defaultLanguage: "en", languages: ["en", "pt", "es"], versions: ["1.0.0"] },
    configuration: { site: { defaultTheme: "aurora-dark" }, version: { routeDefaults: { titlePosition: "center" } } },
    layouts: [{ id: "aurora-dark", name: "Aurora Dark", mode: "dark", colors: { primary: "#22c55e" } }],
    menus: [{ id: 1, title: "Guides", type: "md", pageId: 1, submenus: [{ id: 2, title: "Install", type: "md", pageId: 2 }] }],
    pages: [
        {
            id: 1,
            type: "md",
            title: "Overview",
            description: "What the project does",
            address: "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=1",
            file: "gitpagedocs/docs/versions/1.0.0/en/md/overview.md",
            text: "# Overview\n\nRead the [guide](https://example.com/guide).",
            links: [{ url: "https://example.com/guide", text: "guide", kind: "link" }],
        },
        {
            id: 5,
            type: "video",
            title: "Tour",
            address: "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=5",
            media: { kind: "youtube", url: "https://www.youtube.com/watch?v=r8jQ9hVA2qs" },
            links: [{ url: "https://www.youtube.com/watch?v=r8jQ9hVA2qs", text: "Tour", kind: "video" }],
        },
    ],
}, null, 2);

const list = (values) => values.map((value) => `\`${value}\``).join(", ");

/** One row of the settings table: the key, what it starts as and what it does. */
const row = (key, value, text) => `| \`${key}\` | \`${JSON.stringify(value)}\` | ${text} |`;

function settingsTable(words) {
    return [
        `| ${words.key} | ${words.startsAs} | ${words.does} |`,
        "| --- | --- | --- |",
        row("enabled", true, words.enabled),
        row("fileName", fileName, words.fileName),
        row("siteAddress", "", words.siteAddress),
        row("versions", versions, words.versions),
        row("indent", indent, words.indent),
        row("maxFileCharacters", maxFileCharacters, words.maxFileCharacters),
        row("view", view, words.view),
        row("include.site", include.site, words.includeSite),
        row("include.configuration", include.configuration, words.includeConfiguration),
        row("include.layouts", include.layouts, words.includeLayouts),
        row("include.menus", include.menus, words.includeMenus),
        row("include.pages", include.pages, words.includePages),
        row("include.text", include.text, words.includeText),
        row("include.links", include.links, words.includeLinks),
        row("include.protectedPages", include.protectedPages, words.includeProtectedPages),
        `| \`contentTypes\` | ${list(contentTypes)} | ${words.contentTypes} |`,
    ].join("\n");
}

const TABLE = {
    en: settingsTable({
        key: "Setting",
        startsAs: "Starts as",
        does: "What it does",
        enabled: "Writes the files and lets the site show one when an address asks for it",
        fileName: "Name of the file written in each language: one file name ending in `.json`, with no folder",
        siteAddress: "The address the site is served at, which pages and files are linked from. Empty takes the address the site is published at (its repository and its publish path), then `site.rendering`",
        versions: "`latest` writes the newest version only; `all` writes every version the site lists",
        indent: "Spaces each level is indented with, from 0 to 8; `0` writes the file in one line",
        maxFileCharacters: "A file longer than this is listed without what it says, marked `\"textOmitted\": \"tooLong\"`",
        view: "How the site shows the file: `file` is its text and nothing else, as a browser shows a JSON file; `page` is a page of the site with buttons to copy it and save it",
        includeSite: "The name of the site, its address, its languages and its versions",
        includeConfiguration: "The settings of the site, what the version says for all its pages and the settings of each page",
        includeLayouts: "The layouts the project keeps in its layouts folder, with their colors",
        includeMenus: "The menus and submenus, with their ids, in the order the site shows them",
        includePages: "One entry for each page",
        includeText: "What the files of a page say: Markdown, HTML, diagrams, code and the content of covers, downloads and links",
        includeLinks: "The addresses each page names: links, pictures, videos, audios, PDFs and files to download",
        includeProtectedPages: "Also the pages only some readers may open, and the file of a site that asks for a password",
        contentTypes: "The kinds of content whose pages and menus are described, by the names an address gives them in `only=<type>`",
    }),
    pt: settingsTable({
        key: "Configuração",
        startsAs: "Começa como",
        does: "O que faz",
        enabled: "Escreve os arquivos e deixa o site mostrar um deles quando o endereço pede",
        fileName: "Nome do arquivo escrito em cada idioma: um nome de arquivo terminado em `.json`, sem pasta",
        siteAddress: "O endereço em que o site é servido, a partir do qual as páginas e os arquivos são ligados. Vazio usa o endereço em que o site é publicado (o repositório e o caminho de publicação) e depois `site.rendering`",
        versions: "`latest` escreve só a versão mais nova; `all` escreve todas as versões que o site lista",
        indent: "Espaços de recuo de cada nível, de 0 a 8; `0` escreve o arquivo em uma linha",
        maxFileCharacters: "Um arquivo maior que isso é listado sem o seu texto, marcado com `\"textOmitted\": \"tooLong\"`",
        view: "Como o site mostra o arquivo: `file` é o texto dele e mais nada, como um navegador mostra um arquivo JSON; `page` é uma página do site com botões para copiar e salvar",
        includeSite: "O nome do site, o seu endereço, os seus idiomas e as suas versões",
        includeConfiguration: "As configurações do site, o que a versão define para todas as páginas e as configurações de cada página",
        includeLayouts: "Os layouts que o projeto guarda na sua pasta de layouts, com as suas cores",
        includeMenus: "Os menus e submenus, com os seus ids, na ordem em que o site os mostra",
        includePages: "Uma entrada para cada página",
        includeText: "O que os arquivos de uma página dizem: Markdown, HTML, diagramas, código e o conteúdo de capas, downloads e links",
        includeLinks: "Os endereços que cada página cita: links, imagens, vídeos, áudios, PDFs e arquivos para baixar",
        includeProtectedPages: "Também as páginas que só alguns leitores podem abrir, e o arquivo de um site que pede senha",
        contentTypes: "Os tipos de conteúdo cujas páginas e menus são descritos, com os nomes que um endereço lhes dá em `only=<tipo>`",
    }),
    es: settingsTable({
        key: "Ajuste",
        startsAs: "Empieza como",
        does: "Qué hace",
        enabled: "Escribe los archivos y permite que el sitio muestre uno cuando la dirección lo pide",
        fileName: "Nombre del archivo escrito en cada idioma: un nombre de archivo terminado en `.json`, sin carpeta",
        siteAddress: "La dirección en la que se sirve el sitio, desde la que se enlazan las páginas y los archivos. Vacío usa la dirección en la que se publica el sitio (el repositorio y la ruta de publicación) y después `site.rendering`",
        versions: "`latest` escribe solo la versión más nueva; `all` escribe todas las versiones que el sitio lista",
        indent: "Espacios de sangría de cada nivel, de 0 a 8; `0` escribe el archivo en una línea",
        maxFileCharacters: "Un archivo más largo que esto se lista sin su texto, marcado con `\"textOmitted\": \"tooLong\"`",
        view: "Cómo muestra el sitio el archivo: `file` es su texto y nada más, como un navegador muestra un archivo JSON; `page` es una página del sitio con botones para copiarlo y guardarlo",
        includeSite: "El nombre del sitio, su dirección, sus idiomas y sus versiones",
        includeConfiguration: "Los ajustes del sitio, lo que la versión define para todas sus páginas y los ajustes de cada página",
        includeLayouts: "Los layouts que el proyecto guarda en su carpeta de layouts, con sus colores",
        includeMenus: "Los menús y submenús, con sus ids, en el orden en que el sitio los muestra",
        includePages: "Una entrada por cada página",
        includeText: "Lo que dicen los archivos de una página: Markdown, HTML, diagramas, código y el contenido de portadas, descargas y enlaces",
        includeLinks: "Las direcciones que cada página nombra: enlaces, imágenes, vídeos, audios, PDF y archivos para descargar",
        includeProtectedPages: "También las páginas que solo algunos lectores pueden abrir, y el archivo de un sitio que pide contraseña",
        contentTypes: "Los tipos de contenido cuyas páginas y menús se describen, con los nombres que una dirección les da en `only=<tipo>`",
    }),
};

export const JSON_CONTEXT_DOCS = {
    en: `## JSON context: the whole documentation in one file

For each language, the command line writes one JSON file that carries the whole documentation of the newest version, to be handed to an AI model or read by a program:

\`\`\`text
${FILE_PATH}
\`\`\`

It carries the site and its settings, the layouts of the project, every menu and submenu with its id, and every page with its title, its description, its address in the site, what its files say (Markdown, HTML, diagrams, code, covers, downloads and links) and every address it names: links, pictures, videos, audios, PDFs and files to download. A video or an audio a service keeps is given by the address that opens it, and a file of the documentation by the address the site serves it at, with its place in the project.

**Opening it in the site.** Add \`jsoncontext=<file name>\` to the address of the documentation. The site shows the file of the language the address names (\`lang\`, or else \`menu\`; with neither, the language being read) and of the version shown (\`version\`). It shows it as a browser shows a JSON file: the whole text of the file and nothing else, so whoever selects the page and copies it takes the file as it is stored:

\`\`\`text
${SITE_ADDRESS}
${VIEWER_ADDRESS}
\`\`\`

Add \`jsoncontextview=page\` to read the same file in a page of the site, under its title and what it holds, with buttons to copy it, save it, open the stored file and go back to the documentation. A site whose \`site.jsonContext.view\` is \`page\` shows that page first, and \`jsoncontextview=file\` asks it for the file itself.

**The button of the header.** The header draws a button with an exclamation mark that opens the JSON context in a dialog over the page, with no address to type: one tab for each language the documentation is written in, starting with the language being read, and under it the whole file as it is stored, with buttons to copy it, save it and open the stored file in the browser. A file is fetched only when its language is chosen. \`site.headerControls.jsonContext\` set to \`false\` leaves the button out, \`site.icons.jsonContext\` chooses its icon, and a site that is written no file, because its \`site.jsonContext.enabled\` is \`false\` or because it asks for a password, draws none.

**When it is written.** Every time the command line writes the site (\`gitpagedocs\`, \`gitpagedocs ai\`, \`gitpagedocs document\`), from the files as they are on disk, so it always carries every page, whoever wrote them. The documentation studio writes it too, into what it exports. After a change made by hand, write it again:

\`\`\`bash
gitpagedocs context
\`\`\`

**Settings.** Everything about it is a setting under \`site.jsonContext\`; a setting that is left out keeps what it starts as:

\`\`\`json
${SETTINGS_EXAMPLE}
\`\`\`

${TABLE.en}

**What stays out.** The file is open to everyone who reaches the site or the repository. A site that asks for a password gets none, and a page with \`authorization\` is left out, unless \`include.protectedPages\` is on. The settings are copied without \`docsAccess\`, \`auth\`, \`authorization\` and any value kept under a name that tells of a key, a secret, a token, a password or a credential. Only files of the project are read, and none that keeps a secret (\`.env\`, private keys).

**The shape of the file:**

\`\`\`json
${DOCUMENT_EXAMPLE}
\`\`\`

A page made of several contents has \`"type": "composed"\` and lists its \`blocks\` by the pages they show. A page whose file is a configuration (cover, downloads, links, code, a diagram with a scenario) carries it under \`data\`, and the files it names under \`files\`.

`,
    pt: `## Contexto JSON: a documentação inteira em um arquivo

Para cada idioma, a linha de comando escreve um arquivo JSON que leva a documentação inteira da versão mais nova, para ser entregue a um modelo de IA ou lido por um programa:

\`\`\`text
${FILE_PATH}
\`\`\`

Ele leva o site e as suas configurações, os layouts do projeto, cada menu e submenu com o seu id, e cada página com o seu título, a sua descrição, o seu endereço no site, o que os seus arquivos dizem (Markdown, HTML, diagramas, código, capas, downloads e links) e cada endereço que ela cita: links, imagens, vídeos, áudios, PDFs e arquivos para baixar. Um vídeo ou um áudio guardado em um serviço é dado pelo endereço que o abre, e um arquivo da documentação pelo endereço em que o site o serve, junto com o seu lugar no projeto.

**Abrir no site.** Acrescente \`jsoncontext=<nome do arquivo>\` ao endereço da documentação. O site mostra o arquivo do idioma que o endereço indica (\`lang\` ou, na falta dele, \`menu\`; sem nenhum dos dois, o idioma que está sendo lido) e da versão mostrada (\`version\`). Ele aparece como um navegador mostra um arquivo JSON: o texto inteiro do arquivo e mais nada; quem seleciona a página e copia leva o arquivo como está guardado:

\`\`\`text
${SITE_ADDRESS}
${VIEWER_ADDRESS}
\`\`\`

Acrescente \`jsoncontextview=page\` para ler o mesmo arquivo em uma página do site, com o título, o que ele contém e botões para copiar, salvar, abrir o arquivo guardado e voltar à documentação. Um site com \`site.jsonContext.view\` em \`page\` mostra essa página primeiro, e \`jsoncontextview=file\` pede a ele o próprio arquivo.

**O botão do cabeçalho.** O cabeçalho desenha um botão com um ponto de exclamação que abre o contexto JSON em um modal por cima da página, sem endereço para digitar: uma aba para cada idioma em que a documentação está escrita, começando pelo idioma que está sendo lido, e abaixo dela o arquivo inteiro como está guardado, com botões para copiar, salvar e abrir o arquivo guardado no navegador. Um arquivo só é buscado quando o idioma dele é escolhido. \`site.headerControls.jsonContext\` em \`false\` tira o botão, \`site.icons.jsonContext\` escolhe o ícone dele, e um site que não recebe o arquivo, por ter \`site.jsonContext.enabled\` em \`false\` ou por pedir senha, não desenha nenhum.

**Quando é escrito.** Sempre que a linha de comando escreve o site (\`gitpagedocs\`, \`gitpagedocs ai\`, \`gitpagedocs document\`), a partir dos arquivos como estão no disco: por isso ele sempre leva todas as páginas, seja quem for que as escreveu. O estúdio de documentação também o escreve, dentro do que exporta. Depois de uma mudança feita à mão, escreva-o de novo:

\`\`\`bash
gitpagedocs context
\`\`\`

**Configurações.** Tudo nele é uma configuração em \`site.jsonContext\`; a que for omitida fica como começa:

\`\`\`json
${SETTINGS_EXAMPLE}
\`\`\`

${TABLE.pt}

**O que fica de fora.** O arquivo é aberto a todos que alcançam o site ou o repositório. Um site que pede senha não recebe nenhum, e uma página com \`authorization\` fica de fora, a menos que \`include.protectedPages\` esteja ligado. As configurações são copiadas sem \`docsAccess\`, \`auth\`, \`authorization\` e sem nenhum valor guardado sob um nome que indique chave, segredo, token, senha ou credencial. Só arquivos do projeto são lidos, e nenhum que guarde um segredo (\`.env\`, chaves privadas).

**O formato do arquivo:**

\`\`\`json
${DOCUMENT_EXAMPLE}
\`\`\`

Uma página feita de vários conteúdos tem \`"type": "composed"\` e lista os seus \`blocks\` pelas páginas que eles mostram. Uma página cujo arquivo é uma configuração (capa, downloads, links, código, diagrama com cenário) a leva em \`data\`, e os arquivos que ela cita em \`files\`.

`,
    es: `## Contexto JSON: toda la documentación en un archivo

Para cada idioma, la línea de comandos escribe un archivo JSON que lleva toda la documentación de la versión más nueva, para entregarla a un modelo de IA o para que la lea un programa:

\`\`\`text
${FILE_PATH}
\`\`\`

Lleva el sitio y sus ajustes, los layouts del proyecto, cada menú y submenú con su id, y cada página con su título, su descripción, su dirección en el sitio, lo que dicen sus archivos (Markdown, HTML, diagramas, código, portadas, descargas y enlaces) y cada dirección que nombra: enlaces, imágenes, vídeos, audios, PDF y archivos para descargar. Un vídeo o un audio que guarda un servicio se da por la dirección que lo abre, y un archivo de la documentación por la dirección en la que el sitio lo sirve, junto con su lugar en el proyecto.

**Abrirlo en el sitio.** Añade \`jsoncontext=<nombre del archivo>\` a la dirección de la documentación. El sitio muestra el archivo del idioma que la dirección indica (\`lang\` o, a falta de él, \`menu\`; sin ninguno de los dos, el idioma que se está leyendo) y de la versión mostrada (\`version\`). Aparece como un navegador muestra un archivo JSON: el texto entero del archivo y nada más; quien selecciona la página y la copia se lleva el archivo tal como está guardado:

\`\`\`text
${SITE_ADDRESS}
${VIEWER_ADDRESS}
\`\`\`

Añade \`jsoncontextview=page\` para leer el mismo archivo en una página del sitio, con su título, lo que contiene y botones para copiarlo, guardarlo, abrir el archivo guardado y volver a la documentación. Un sitio con \`site.jsonContext.view\` en \`page\` muestra esa página primero, y \`jsoncontextview=file\` le pide el propio archivo.

**El botón del encabezado.** El encabezado dibuja un botón con un signo de exclamación que abre el contexto JSON en un diálogo sobre la página, sin dirección que escribir: una pestaña para cada idioma en que está escrita la documentación, empezando por el idioma que se está leyendo, y debajo el archivo entero tal como está guardado, con botones para copiarlo, guardarlo y abrir el archivo guardado en el navegador. Un archivo solo se pide cuando se elige su idioma. \`site.headerControls.jsonContext\` en \`false\` quita el botón, \`site.icons.jsonContext\` elige su icono, y un sitio al que no se le escribe el archivo, por tener \`site.jsonContext.enabled\` en \`false\` o por pedir contraseña, no dibuja ninguno.

**Cuándo se escribe.** Cada vez que la línea de comandos escribe el sitio (\`gitpagedocs\`, \`gitpagedocs ai\`, \`gitpagedocs document\`), a partir de los archivos tal como están en el disco: por eso siempre lleva todas las páginas, las haya escrito quien las haya escrito. El estudio de documentación también lo escribe, dentro de lo que exporta. Después de un cambio hecho a mano, escríbelo de nuevo:

\`\`\`bash
gitpagedocs context
\`\`\`

**Ajustes.** Todo en él es un ajuste en \`site.jsonContext\`; el que se omite queda como empieza:

\`\`\`json
${SETTINGS_EXAMPLE}
\`\`\`

${TABLE.es}

**Lo que queda fuera.** El archivo está abierto a todos los que alcanzan el sitio o el repositorio. Un sitio que pide contraseña no recibe ninguno, y una página con \`authorization\` queda fuera, salvo que \`include.protectedPages\` esté activado. Los ajustes se copian sin \`docsAccess\`, \`auth\`, \`authorization\` y sin ningún valor guardado bajo un nombre que indique clave, secreto, token, contraseña o credencial. Solo se leen archivos del proyecto, y ninguno que guarde un secreto (\`.env\`, claves privadas).

**La forma del archivo:**

\`\`\`json
${DOCUMENT_EXAMPLE}
\`\`\`

Una página hecha de varios contenidos tiene \`"type": "composed"\` y lista sus \`blocks\` por las páginas que muestran. Una página cuyo archivo es una configuración (portada, descargas, enlaces, código, diagrama con escenario) la lleva en \`data\`, y los archivos que nombra en \`files\`.

`,
};
