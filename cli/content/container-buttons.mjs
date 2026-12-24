import { getDefaultSiteConfig } from "../data/default-site-config.mjs";

const defaults = JSON.stringify({ site: { containerButtons: getDefaultSiteConfig("").containerButtons } }, null, 2);

/** A route with one button of each kind, in the language of the guide. */
const routeIn = (language, { start, publish, publishAnchor, reference }) => JSON.stringify({
  id: 2,
  path: { [language]: `gitpagedocs/docs/versions/<version>/${language}/md/project-overview.md` },
  buttons: {
    alignment: "center",
    items: [
      { label: start, icon: "FiArrowRight", iconPosition: "end", route: 1 },
      { label: publish, icon: "FiUploadCloud", style: "secondary", route: 1, anchor: publishAnchor },
      { label: reference, icon: "FiBook", style: "secondary", url: "https://example.com/reference", open: "inPage" },
    ],
  },
}, null, 2);

export const CONTAINER_BUTTONS_DOCS = {
  en: `## Buttons of your own on a container

A container can have buttons its author makes. Each leads to a page of the documentation, to a point of a page or to an address, or shows the page of an address right there. They are the \`buttons\` of a route, of any type:

\`\`\`json
${routeIn("en", { start: "Getting started", publish: "Publish", publishAnchor: "read-and-publish", reference: "Reference" })}
\`\`\`

| Option of a button | Values and behavior |
| --- | --- |
| \`label\` | The text: one for every language, or one for each, as \`{ "en": "Open", "pt": "Abrir" }\`. |
| \`icon\` / \`iconPosition\` | A React Icons tag, and the side of the text it stands at: \`start\` (the default) or \`end\`. A button has a text, an icon or both; one with an icon alone is named by where it leads. |
| \`style\` | \`primary\` (the default) or \`secondary\`. |
| \`route\` | The id of a page of the documentation. It wins over \`url\`. |
| \`anchor\` | The id of a heading of that page, or of the page the button is on when it has no \`route\`. One for every language, or one for each. |
| \`url\` | An address of the web, \`mailto:\`, \`tel:\` or a path of the site. One for every language, or one for each. |
| \`open\` | \`direct\` goes there without loading the site again, the default for a page and for a point. \`sameTab\` loads the address in the tab. \`newTab\` opens another tab, the default for an address. \`inPage\` shows the page of a \`url\` under the buttons, and hides it when the button is pressed again. |
| \`enabled\` | \`false\` keeps the button written and leaves it out of the page. |

\`site.containerButtons\` says where the buttons of every container stand. A route says it for its own with the same options inside \`buttons\`:

\`\`\`json
${defaults}
\`\`\`

| Option | Values and behavior |
| --- | --- |
| \`enabled\` | \`true\` (the default), or \`false\` to show none and keep them written. |
| \`alignment\` | \`left\`, \`center\` (the default) or \`right\`. |
| \`placement\` | \`top\`, \`bottom\` (the default) or \`both\`: above what the container shows, under it, or in both places. |

A button with nothing to open, or with an address of another kind, such as \`javascript:\`, is left out, and the console of the browser says which one it was and why. The id of a page that does not exist opens the first page. The buttons go on to another line where there is no room for them, and the JSON context lists where they lead among the links of the page.`,
  pt: `## Botões seus em um container

Um container pode ter botões que o autor cria. Cada um leva a uma página da documentação, a um ponto de uma página ou a um endereço, ou mostra a página de um endereço ali mesmo. Eles são os \`buttons\` de uma rota, de qualquer tipo:

\`\`\`json
${routeIn("pt", { start: "Primeiros passos", publish: "Publicar", publishAnchor: "ler-e-publicar", reference: "Referência" })}
\`\`\`

| Opção de um botão | Valores e comportamento |
| --- | --- |
| \`label\` | O texto: um para todos os idiomas, ou um para cada, como \`{ "en": "Open", "pt": "Abrir" }\`. |
| \`icon\` / \`iconPosition\` | Uma tag do React Icons e o lado do texto em que ela fica: \`start\` (o padrão) ou \`end\`. Um botão tem um texto, um ícone ou os dois; um que só tem ícone recebe o nome do lugar para onde leva. |
| \`style\` | \`primary\` (o padrão) ou \`secondary\`. |
| \`route\` | O id de uma página da documentação. Tem prioridade sobre \`url\`. |
| \`anchor\` | O id de um título daquela página, ou da página em que o botão está quando ele não tem \`route\`. Um para todos os idiomas, ou um para cada. |
| \`url\` | Um endereço da web, \`mailto:\`, \`tel:\` ou um caminho do site. Um para todos os idiomas, ou um para cada. |
| \`open\` | \`direct\` vai até lá sem carregar o site de novo, o padrão para uma página e para um ponto. \`sameTab\` carrega o endereço na mesma aba. \`newTab\` abre outra aba, o padrão para um endereço. \`inPage\` mostra a página de uma \`url\` embaixo dos botões, e esconde quando o botão é apertado de novo. |
| \`enabled\` | \`false\` mantém o botão escrito e o deixa fora da página. |

\`site.containerButtons\` diz onde ficam os botões de todos os containers. Uma rota diz isso para os dela com as mesmas opções dentro de \`buttons\`:

\`\`\`json
${defaults}
\`\`\`

| Opção | Valores e comportamento |
| --- | --- |
| \`enabled\` | \`true\` (o padrão), ou \`false\` para não mostrar nenhum e mantê-los escritos. |
| \`alignment\` | \`left\`, \`center\` (o padrão) ou \`right\`. |
| \`placement\` | \`top\`, \`bottom\` (o padrão) ou \`both\`: acima do que o container mostra, embaixo, ou nos dois lugares. |

Um botão sem nada para abrir, ou com um endereço de outro tipo, como \`javascript:\`, fica de fora, e o console do navegador diz qual foi e por quê. O id de uma página que não existe abre a primeira página. Os botões passam para outra linha onde não há espaço para eles, e o contexto JSON lista para onde levam entre os links da página.`,
  es: `## Botones propios en un contenedor

Un contenedor puede tener botones que crea su autor. Cada uno lleva a una página de la documentación, a un punto de una página o a una dirección, o muestra la página de una dirección allí mismo. Son los \`buttons\` de una ruta, de cualquier tipo:

\`\`\`json
${routeIn("es", { start: "Primeros pasos", publish: "Publicar", publishAnchor: "leer-y-publicar", reference: "Referencia" })}
\`\`\`

| Opción de un botón | Valores y comportamiento |
| --- | --- |
| \`label\` | El texto: uno para todos los idiomas, o uno para cada uno, como \`{ "en": "Open", "es": "Abrir" }\`. |
| \`icon\` / \`iconPosition\` | Una tag de React Icons y el lado del texto en el que está: \`start\` (el predeterminado) o \`end\`. Un botón tiene un texto, un icono o ambos; uno que solo tiene icono recibe el nombre del lugar al que lleva. |
| \`style\` | \`primary\` (el predeterminado) o \`secondary\`. |
| \`route\` | El id de una página de la documentación. Tiene prioridad sobre \`url\`. |
| \`anchor\` | El id de un título de esa página, o de la página en la que está el botón cuando no tiene \`route\`. Uno para todos los idiomas, o uno para cada uno. |
| \`url\` | Una dirección de la web, \`mailto:\`, \`tel:\` o una ruta del sitio. Una para todos los idiomas, o una para cada uno. |
| \`open\` | \`direct\` va allí sin cargar el sitio de nuevo, el predeterminado para una página y para un punto. \`sameTab\` carga la dirección en la misma pestaña. \`newTab\` abre otra pestaña, el predeterminado para una dirección. \`inPage\` muestra la página de una \`url\` debajo de los botones, y la oculta cuando se pulsa el botón de nuevo. |
| \`enabled\` | \`false\` mantiene el botón escrito y lo deja fuera de la página. |

\`site.containerButtons\` dice dónde están los botones de todos los contenedores. Una ruta lo dice para los suyos con las mismas opciones dentro de \`buttons\`:

\`\`\`json
${defaults}
\`\`\`

| Opción | Valores y comportamiento |
| --- | --- |
| \`enabled\` | \`true\` (el predeterminado), o \`false\` para no mostrar ninguno y mantenerlos escritos. |
| \`alignment\` | \`left\`, \`center\` (el predeterminado) o \`right\`. |
| \`placement\` | \`top\`, \`bottom\` (el predeterminado) o \`both\`: encima de lo que muestra el contenedor, debajo, o en ambos lugares. |

Un botón sin nada que abrir, o con una dirección de otro tipo, como \`javascript:\`, queda fuera, y la consola del navegador dice cuál fue y por qué. El id de una página que no existe abre la primera página. Los botones pasan a otra línea donde no hay espacio para ellos, y el contexto JSON lista a dónde llevan entre los enlaces de la página.`,
};
