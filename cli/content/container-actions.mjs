import { ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { getDefaultSiteConfig } from "../data/default-site-config.mjs";

const defaults = JSON.stringify({ site: { containerActions: getDefaultSiteConfig("").containerActions } }, null, 2);
const routeIn = (language) => JSON.stringify({
  id: 2,
  path: { [language]: `gitpagedocs/docs/versions/<version>/${language}/md/project-overview.md` },
  actions: { alignment: "left", controls: { download: false }, icons: { copy: "FiClipboard" } },
}, null, 2);
const collections = ROUTE_LIST_KEYS.map((name) => `\`${name}\``).join(", ");

export const CONTAINER_ACTIONS_DOCS = {
  en: `## Actions above a container

Above its content, a container has what can be done with it: copy its text, download it, open it on a page of its own and show it over the whole screen. Each container has the ones it can do. A Markdown page, a program and a diagram have the four; the others have the last two. \`site.containerActions\` in \`gitpagedocs/config.json\` sets them for every container:

\`\`\`json
${defaults}
\`\`\`

\`actions\` on a route sets them for the container of that route. Every route collection accepts it: ${collections}. This route puts its actions at the left, leaves the download out and draws the copy with another icon:

\`\`\`json
${routeIn("en")}
\`\`\`

| Option | Values and behavior |
| --- | --- |
| \`alignment\` | \`left\`, \`center\` or \`right\`; default \`right\`. |
| \`controls.copy\`, \`controls.download\`, \`controls.openAlone\`, \`controls.fullscreen\` | \`true\` or \`false\`; all \`true\`. \`false\` leaves that one out. Without \`download\`, a diagram does not offer its SVG file either. |
| \`icons.copy\`, \`icons.copied\`, \`icons.download\`, \`icons.openAlone\`, \`icons.fullscreen\` | The React Icons tags they are drawn with. \`copied\` takes the place of \`copy\` for a moment, once the text was copied. |
| \`iconSize\` | A CSS size, such as \`20px\`; default \`1.2rem\`. |

An option of the route wins over the same option of the site, one option at a time, and a value that is not accepted counts as left out. The reading mode follows the same options, besides \`site.focusMode\`. \`fullscreenEnabled\` on a route also turns the whole screen on or off: it is on, except for a cover, a links container and a PDF, which have it only where their route says \`fullscreenEnabled: true\`. A PDF keeps its download and its new tab in \`site.pdf\` and in the \`pdf\` of its route.`,
  pt: `## Ações acima de um container

Acima do conteúdo, um container tem o que dá para fazer com ele: copiar o texto, baixar, abrir em uma página própria e mostrar na tela inteira. Cada container tem as que consegue fazer. Uma página Markdown, um programa e um diagrama têm as quatro; os outros têm as duas últimas. \`site.containerActions\` em \`gitpagedocs/config.json\` define as ações de todos os containers:

\`\`\`json
${defaults}
\`\`\`

\`actions\` em uma rota define as ações do container daquela rota. Toda coleção de rotas aceita essa opção: ${collections}. Esta rota põe as ações à esquerda, tira o download e desenha a cópia com outro ícone:

\`\`\`json
${routeIn("pt")}
\`\`\`

| Opção | Valores e comportamento |
| --- | --- |
| \`alignment\` | \`left\`, \`center\` ou \`right\`; padrão \`right\`. |
| \`controls.copy\`, \`controls.download\`, \`controls.openAlone\`, \`controls.fullscreen\` | \`true\` ou \`false\`; todas \`true\`. \`false\` tira aquela ação. Sem \`download\`, um diagrama também não oferece o arquivo SVG. |
| \`icons.copy\`, \`icons.copied\`, \`icons.download\`, \`icons.openAlone\`, \`icons.fullscreen\` | As tags do React Icons com que são desenhadas. \`copied\` fica no lugar de \`copy\` por um momento, depois que o texto foi copiado. |
| \`iconSize\` | Um tamanho CSS, como \`20px\`; padrão \`1.2rem\`. |

Uma opção da rota tem prioridade sobre a mesma opção do site, uma opção por vez, e um valor que não é aceito conta como ausente. O modo leitura segue as mesmas opções, além de \`site.focusMode\`. \`fullscreenEnabled\` em uma rota também liga ou desliga a tela inteira: ela vem ligada, menos em uma capa, em um container de links e em um PDF, que só a têm quando a rota diz \`fullscreenEnabled: true\`. Um PDF guarda o download e a nova aba em \`site.pdf\` e no \`pdf\` da rota.`,
  es: `## Acciones encima de un contenedor

Encima de su contenido, un contenedor tiene lo que se puede hacer con él: copiar su texto, descargarlo, abrirlo en una página propia y mostrarlo en toda la pantalla. Cada contenedor tiene las que puede hacer. Una página Markdown, un programa y un diagrama tienen las cuatro; los demás tienen las dos últimas. \`site.containerActions\` en \`gitpagedocs/config.json\` define las acciones de todos los contenedores:

\`\`\`json
${defaults}
\`\`\`

\`actions\` en una ruta define las acciones del contenedor de esa ruta. Toda colección de rutas acepta esta opción: ${collections}. Esta ruta pone sus acciones a la izquierda, quita la descarga y dibuja la copia con otro icono:

\`\`\`json
${routeIn("es")}
\`\`\`

| Opción | Valores y comportamiento |
| --- | --- |
| \`alignment\` | \`left\`, \`center\` o \`right\`; predeterminado \`right\`. |
| \`controls.copy\`, \`controls.download\`, \`controls.openAlone\`, \`controls.fullscreen\` | \`true\` o \`false\`; todas \`true\`. \`false\` quita esa acción. Sin \`download\`, un diagrama tampoco ofrece su archivo SVG. |
| \`icons.copy\`, \`icons.copied\`, \`icons.download\`, \`icons.openAlone\`, \`icons.fullscreen\` | Las tags de React Icons con las que se dibujan. \`copied\` ocupa el lugar de \`copy\` por un momento, después de copiar el texto. |
| \`iconSize\` | Un tamaño CSS, como \`20px\`; predeterminado \`1.2rem\`. |

Una opción de la ruta tiene prioridad sobre la misma opción del sitio, una opción a la vez, y un valor que no se acepta cuenta como ausente. El modo de lectura sigue las mismas opciones, además de \`site.focusMode\`. \`fullscreenEnabled\` en una ruta también activa o desactiva la pantalla completa: viene activada, salvo en una portada, en un contenedor de enlaces y en un PDF, que solo la tienen cuando su ruta dice \`fullscreenEnabled: true\`. Un PDF guarda su descarga y su nueva pestaña en \`site.pdf\` y en el \`pdf\` de su ruta.`,
};
