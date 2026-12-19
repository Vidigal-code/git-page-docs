/** How the entries of a document guide are aligned: a section of the guide page, in every language of the site. */
const route = JSON.stringify({ id: 43, routeGuideBrand: true, routeGuideBrandPosition: "right", routeGuideBrandAlignment: "left" }, null, 2);
const site = JSON.stringify({ site: { routeGuideBrandAlignmentDefault: "left" } }, null, 2);
const ini = ["[site]", "routeGuideBrandAlignmentDefault = left"].join("\n");

export const ROUTE_GUIDE_ALIGNMENT_DOCS = {
  en: `## Align the entries

\`routeGuideBrandAlignment\` sets where the entries stand inside the guide: \`left\`, \`center\` or \`right\`. It is separate from \`routeGuideBrandPosition\`, which sets where the guide itself stands, so a guide at the right of the document can keep its entries at the left:

\`\`\`json
${route}
\`\`\`

The alignment applies at every screen width. On screens wider than 1024 CSS pixels, the entry of a deeper heading steps in from the side the entries are aligned to, and the bar of the active entry stands at the right when they are aligned to the right; centered entries have no step.

To align the guide of every document, write \`routeGuideBrandAlignmentDefault\` in \`site\`, in \`gitpagedocs/config.json\`:

\`\`\`json
${site}
\`\`\`

| Where it is written | Key | Guides it aligns |
| --- | --- | --- |
| An item of \`routesMd\` | \`routeGuideBrandAlignment\` | The guide of that document |
| \`routeDefaults\` of a version configuration | \`routeGuideBrandAlignment\` | Every Markdown route of that version |
| \`site\` | \`routeGuideBrandAlignmentDefault\` | Every document of the site |

The alignment of a route wins over the one of \`routeDefaults\`, which wins over the one of the site. A value that is none of the three names counts as left out. When no alignment is written, the entries stay where they stood before the option existed: centered when the position is \`center\` and on screens up to 1024 CSS pixels wide, and at the left otherwise.

The keys are the same in every configuration format (\`.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` and \`.ini\`). In an \`.ini\` file:

\`\`\`ini
${ini}
\`\`\``,
  pt: `## Alinhe as entradas

\`routeGuideBrandAlignment\` define onde as entradas ficam dentro do guia: \`left\`, \`center\` ou \`right\`. É independente de \`routeGuideBrandPosition\`, que define onde o próprio guia fica, então um guia à direita do documento pode manter as entradas à esquerda:

\`\`\`json
${route}
\`\`\`

O alinhamento vale em qualquer largura de tela. Em telas com mais de 1024 pixels CSS, a entrada de um título mais profundo recua a partir do lado em que as entradas estão alinhadas, e a barra da entrada ativa fica à direita quando elas estão alinhadas à direita; entradas centralizadas não têm recuo.

Para alinhar o guia de todos os documentos, escreva \`routeGuideBrandAlignmentDefault\` em \`site\`, no \`gitpagedocs/config.json\`:

\`\`\`json
${site}
\`\`\`

| Onde é escrito | Chave | Guias que alinha |
| --- | --- | --- |
| Um item de \`routesMd\` | \`routeGuideBrandAlignment\` | O guia daquele documento |
| \`routeDefaults\` da configuração de uma versão | \`routeGuideBrandAlignment\` | Todas as rotas Markdown daquela versão |
| \`site\` | \`routeGuideBrandAlignmentDefault\` | Todos os documentos do site |

O alinhamento da rota vence o de \`routeDefaults\`, que vence o do site. Um valor que não seja um dos três nomes conta como não informado. Sem nenhum alinhamento escrito, as entradas ficam onde ficavam antes de a opção existir: centralizadas quando a posição é \`center\` e em telas de até 1024 pixels CSS de largura, e à esquerda nos demais casos.

As chaves são as mesmas em todos os formatos de configuração (\`.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` e \`.ini\`). Em um arquivo \`.ini\`:

\`\`\`ini
${ini}
\`\`\``,
  es: `## Alinea las entradas

\`routeGuideBrandAlignment\` define dónde quedan las entradas dentro de la guía: \`left\`, \`center\` o \`right\`. Es independiente de \`routeGuideBrandPosition\`, que define dónde queda la propia guía, así que una guía a la derecha del documento puede mantener sus entradas a la izquierda:

\`\`\`json
${route}
\`\`\`

El alineamiento se aplica en cualquier ancho de pantalla. En pantallas de más de 1024 píxeles CSS, la entrada de un título más profundo se sangra desde el lado en el que están alineadas las entradas, y la barra de la entrada activa queda a la derecha cuando están alineadas a la derecha; las entradas centradas no tienen sangría.

Para alinear la guía de todos los documentos, escribe \`routeGuideBrandAlignmentDefault\` en \`site\`, en \`gitpagedocs/config.json\`:

\`\`\`json
${site}
\`\`\`

| Dónde se escribe | Clave | Guías que alinea |
| --- | --- | --- |
| Un elemento de \`routesMd\` | \`routeGuideBrandAlignment\` | La guía de ese documento |
| \`routeDefaults\` de la configuración de una versión | \`routeGuideBrandAlignment\` | Todas las rutas Markdown de esa versión |
| \`site\` | \`routeGuideBrandAlignmentDefault\` | Todos los documentos del sitio |

El alineamiento de la ruta tiene prioridad sobre el de \`routeDefaults\`, que tiene prioridad sobre el del sitio. Un valor que no sea uno de los tres nombres cuenta como no indicado. Si no se escribe ningún alineamiento, las entradas quedan donde quedaban antes de que existiera la opción: centradas cuando la posición es \`center\` y en pantallas de hasta 1024 píxeles CSS de ancho, y a la izquierda en los demás casos.

Las claves son las mismas en todos los formatos de configuración (\`.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` e \`.ini\`). En un archivo \`.ini\`:

\`\`\`ini
${ini}
\`\`\``,
};
