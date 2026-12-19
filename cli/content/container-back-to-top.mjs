import { ROUTE_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { getDefaultSiteConfig } from "../data/default-site-config.mjs";

const defaults = JSON.stringify({ site: { containerBackToTop: getDefaultSiteConfig("").containerBackToTop } }, null, 2);
const route = JSON.stringify({
  id: 55,
  pdf: { pathPdf: { en: "gitpagedocs/docs/versions/<version>/en/pdfs/reference.pdf" } },
  backToTop: { enabled: true, display: "text" },
}, null, 2);
const collections = ROUTE_LIST_KEYS.map((name) => `\`${name}\``).join(", ");
const ini = ["[site.containerBackToTop]", "enabled = true", "minPageHeightViewports = 4", "alignment = center", "display = text"].join("\n");

export const CONTAINER_BACK_TO_TOP_DOCS = {
  en: `## Back to top at the end of a container

A long page can also offer the way back to its top at the end of a container: beside the pagination of that container when it has one, or alone in the same place. This button is separate from the page arrow of \`site.backToTop\` and is off by default. \`site.containerBackToTop\` in \`gitpagedocs/config.json\` holds its options for every container:

\`\`\`json
${defaults}
\`\`\`

Set \`enabled\` to \`true\` there to offer the button in every container, or leave it off and turn it on only where a page needs it, with \`backToTop\` on the route of that container. Every route collection accepts it: ${collections}. This PDF route turns it on and draws it as text:

\`\`\`json
${route}
\`\`\`

| Option | Values and behavior |
| --- | --- |
| \`enabled\` | \`true\` or \`false\`; default \`false\`. |
| \`minPageHeightViewports\` | How many screens tall the page must be for the button to appear: a finite number greater than \`1\`; default \`3\`. It measures the whole page, not the distance already scrolled. |
| \`alignment\` | \`left\`, \`center\` or \`right\`; default \`right\`. Used when the button is alone; beside a pagination, both follow the alignment of that pagination. |
| \`display\` | \`icon\` or \`text\`; default \`icon\`. The text and the accessible name are the \`backToTop\` entry of \`langmenu\` in the language file. |
| \`icon\` / \`iconSize\` | A React Icons tag and a CSS size; defaults \`FiArrowUp\` and \`20px\`. The color follows the active theme. |

An option of the route wins over the same option of the site, one option at a time. An option left out, or written with a value that is not accepted, uses the next one, down to the defaults above. To turn the button on in every route of a version at once, write \`backToTop\` inside \`routeDefaults\` of that version configuration. A route that writes its own \`backToTop\` uses it in place of the whole one of \`routeDefaults\`, so it repeats there what it keeps of it.

The button returns to the top of the page and moves the keyboard focus there, without animation for a reader who asked for reduced motion. In a paginated container it closes the row of the pagination controls, on a wide and on a narrow screen, and takes a line of its own only when a control drawn as text is too wide to leave it room. The options of the route that owns the container apply to every file it shows. When the pagination is only above the content (\`placement: "top"\`), the button keeps its place at the end. A container in fullscreen does not show it, since the page is not what scrolls there.

The keys are the same in every configuration format (\`.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` and \`.ini\`). In an \`.ini\` file:

\`\`\`ini
${ini}
\`\`\`

The paginated containers example (page 50) turns it on in its PDF container.`,
  pt: `## Voltar ao topo no fim de um container

Uma página longa também pode oferecer a volta ao topo no fim de um container: ao lado da paginação desse container, quando ele tem uma, ou sozinho no mesmo lugar. Esse botão é independente da seta da página de \`site.backToTop\` e vem desligado por padrão. \`site.containerBackToTop\` em \`gitpagedocs/config.json\` guarda as opções dele para todos os containers:

\`\`\`json
${defaults}
\`\`\`

Use \`enabled: true\` ali para oferecer o botão em todos os containers, ou deixe desligado e ligue só onde a página precisa, com \`backToTop\` na rota daquele container. Toda coleção de rotas aceita essa opção: ${collections}. Esta rota de PDF liga o botão e o mostra como texto:

\`\`\`json
${route}
\`\`\`

| Opção | Valores e comportamento |
| --- | --- |
| \`enabled\` | \`true\` ou \`false\`; padrão \`false\`. |
| \`minPageHeightViewports\` | Quantas telas de altura a página precisa ter para o botão aparecer: um número finito maior que \`1\`; padrão \`3\`. Mede a página inteira, não a distância já rolada. |
| \`alignment\` | \`left\`, \`center\` ou \`right\`; padrão \`right\`. Vale quando o botão está sozinho; ao lado de uma paginação, os dois seguem o alinhamento dela. |
| \`display\` | \`icon\` ou \`text\`; padrão \`icon\`. O texto e o nome acessível são a entrada \`backToTop\` de \`langmenu\` no arquivo do idioma. |
| \`icon\` / \`iconSize\` | Uma tag do React Icons e um tamanho CSS; padrões \`FiArrowUp\` e \`20px\`. A cor acompanha o tema ativo. |

Uma opção da rota tem prioridade sobre a mesma opção do site, uma opção por vez. Uma opção ausente, ou escrita com um valor que não é aceito, usa a seguinte, até os padrões acima. Para ligar o botão em todas as rotas de uma versão de uma vez, escreva \`backToTop\` dentro de \`routeDefaults\` na configuração daquela versão. Uma rota que escreve o próprio \`backToTop\` usa esse no lugar de todo o de \`routeDefaults\`, então repete nele o que quer manter.

O botão volta ao topo da página e leva o foco do teclado para lá, sem animação para quem pediu movimento reduzido. Em um container paginado ele fecha a linha dos controles da paginação, em telas largas e estreitas, e só ocupa uma linha própria quando um controle mostrado como texto é largo demais para deixar espaço. As opções da rota dona do container valem para todos os arquivos que ele mostra. Quando a paginação fica só acima do conteúdo (\`placement: "top"\`), o botão mantém o lugar dele no fim. Um container em tela cheia não mostra o botão, pois ali não é a página que rola.

As chaves são as mesmas em todos os formatos de configuração (\`.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` e \`.ini\`). Em um arquivo \`.ini\`:

\`\`\`ini
${ini}
\`\`\`

O exemplo de containers paginados (página 50) liga o botão no container de PDF.`,
  es: `## Volver arriba al final de un contenedor

Una página larga también puede ofrecer la vuelta a su inicio al final de un contenedor: junto a la paginación de ese contenedor, cuando tiene una, o solo en el mismo lugar. Este botón es independiente de la flecha de la página de \`site.backToTop\` y viene desactivado por defecto. \`site.containerBackToTop\` en \`gitpagedocs/config.json\` guarda sus opciones para todos los contenedores:

\`\`\`json
${defaults}
\`\`\`

Usa \`enabled: true\` allí para ofrecer el botón en todos los contenedores, o déjalo desactivado y actívalo solo donde la página lo necesita, con \`backToTop\` en la ruta de ese contenedor. Toda colección de rutas acepta esta opción: ${collections}. Esta ruta de PDF activa el botón y lo muestra como texto:

\`\`\`json
${route}
\`\`\`

| Opción | Valores y comportamiento |
| --- | --- |
| \`enabled\` | \`true\` o \`false\`; predeterminado \`false\`. |
| \`minPageHeightViewports\` | Cuántas pantallas de alto debe tener la página para que el botón aparezca: un número finito mayor que \`1\`; predeterminado \`3\`. Mide la página entera, no la distancia ya desplazada. |
| \`alignment\` | \`left\`, \`center\` o \`right\`; predeterminado \`right\`. Se usa cuando el botón está solo; junto a una paginación, ambos siguen la alineación de esta. |
| \`display\` | \`icon\` o \`text\`; predeterminado \`icon\`. El texto y el nombre accesible son la entrada \`backToTop\` de \`langmenu\` en el archivo del idioma. |
| \`icon\` / \`iconSize\` | Una tag de React Icons y un tamaño CSS; predeterminados \`FiArrowUp\` y \`20px\`. El color sigue el tema activo. |

Una opción de la ruta tiene prioridad sobre la misma opción del sitio, una opción a la vez. Una opción ausente, o escrita con un valor que no se acepta, usa la siguiente, hasta los valores predeterminados de arriba. Para activar el botón en todas las rutas de una versión a la vez, escribe \`backToTop\` dentro de \`routeDefaults\` en la configuración de esa versión. Una ruta que escribe su propio \`backToTop\` usa ese en lugar de todo el de \`routeDefaults\`, así que repite en él lo que quiere conservar.

El botón vuelve al inicio de la página y lleva allí el foco del teclado, sin animación para quien pidió movimiento reducido. En un contenedor paginado cierra la línea de los controles de la paginación, en pantallas anchas y estrechas, y solo ocupa una línea propia cuando un control mostrado como texto es demasiado ancho para dejarle espacio. Las opciones de la ruta dueña del contenedor valen para todos los archivos que muestra. Cuando la paginación está solo encima del contenido (\`placement: "top"\`), el botón mantiene su lugar al final. Un contenedor en pantalla completa no lo muestra, pues allí no es la página lo que se desplaza.

Las claves son las mismas en todos los formatos de configuración (\`.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` e \`.ini\`). En un archivo \`.ini\`:

\`\`\`ini
${ini}
\`\`\`

El ejemplo de contenedores paginados (página 50) activa el botón en su contenedor de PDF.`,
};

/** One sentence for the pagination guide, which points to the section above. */
export const CONTAINER_BACK_TO_TOP_POINTERS = {
  en: "A container can also end with a button that returns to the top of the page, right after these controls: turn it on with `site.containerBackToTop` or with `backToTop` on the route, as the Configuration guide explains.",
  pt: "Um container também pode terminar com um botão que volta ao topo da página, logo depois desses controles: ligue com `site.containerBackToTop` ou com `backToTop` na rota, como explica o guia de Configuração.",
  es: "Un contenedor también puede terminar con un botón que vuelve al inicio de la página, justo después de estos controles: actívalo con `site.containerBackToTop` o con `backToTop` en la ruta, como explica la guía de Configuración.",
};
