/** Documentation page of the diagram container, per language. */

import { containerConfigPartsSection } from "./container-config-parts.mjs";

const T = "`";
const FENCE = "```";

const CONFIG_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "routesMmd": [',
  "    {",
  '      "id": 70,',
  '      "title": { "en": "Publishing flow" },',
  '      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid.mmd" }',
  "    },",
  "    {",
  '      "id": 71,',
  '      "title": { "en": "Checkout scenarios" },',
  '      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid-config.json" }',
  "    }",
  "  ],",
  '  "menusHeaderMmd": [',
  '    { "id": 70, "en": { "title": "Publishing flow", "pathClick": "page:70" } },',
  '    { "id": 71, "en": { "title": "Checkout scenarios", "pathClick": "page:71" } }',
  "  ],",
  '  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 },',
  '  "hierarchyMenu": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 }',
  "}",
  FENCE,
].join("\n");

const SCENARIO_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "title": "Checkout flow",',
  '  "diagram": "mermaid-checkout.mmd",',
  '  "playback": { "stepDurationMs": 1600, "speeds": [0.5, 1, 1.5, 2], "defaultSpeed": 1, "autoPlay": false, "loop": false },',
  '  "scenarios": [',
  "    {",
  '      "id": "declined",',
  '      "title": "Payment declined",',
  '      "outcome": "failure",',
  '      "steps": [',
  '        { "title": "Cart", "nodes": ["cart"], "status": "active" },',
  '        { "title": "Payment", "nodes": ["payment"], "edges": ["stock->payment"], "status": "active" },',
  '        { "title": "Declined", "nodes": ["declined"], "edges": ["approved->declined"], "status": "failure", "durationMs": 2400 }',
  "      ]",
  "    }",
  "  ],",
  '  "details": {',
  '    "payment": "The card goes to the payment provider.",',
  '    "stock": { "title": "Stock check", "text": "Every item is reserved for ten minutes." }',
  "  }",
  "}",
  FENCE,
].join("\n");

const MODULE_EXAMPLE = [
  `${FENCE}ts`,
  "const config = {",
  '  source: `flowchart LR',
  "    commit --> build --> test`,",
  "  scenarios: [",
  '    { id: "green", title: "Everything passes", outcome: "success", steps: [{ nodes: ["build"], edges: ["commit->build"], status: "success" }] },',
  "  ],",
  "};",
  "",
  "export default config;",
  FENCE,
].join("\n");

export const MERMAID_DOCS = {
  en: `# Mermaid diagrams

Mermaid is a content type of its own, beside Markdown, HTML, source code, video, audio and PDF. A diagram route opens in a container where the reader moves and zooms the diagram, reads its source, copies it and downloads it as ${T}.mmd${T} or SVG. A route can also carry **scenarios**: named walks through the diagram, played step by step with play, pause, step, restart and speed controls.

Diagrams follow the active layout: the surface, text, border and accent colors of the theme are applied to the diagram, and it is drawn again when the reader changes the theme or its light or dark mode.

## Routes

Add ${T}routesMmd${T}, ${T}menusHeaderMmd${T} and the ${T}mmd${T} position to a version configuration:

${CONFIG_EXAMPLE}

${T}path${T} holds one file per language and decides what the route shows:

| File | Result |
| --- | --- |
| ${T}.mmd${T} or ${T}.mermaid${T} | The diagram alone, with every Mermaid diagram type. |
| ${T}.json${T} | A scenario configuration. |
| ${T}.js${T}, ${T}.mjs${T} or ${T}.ts${T} | The same configuration as the literal of ${T}export default${T}. |
| ${T}.txt${T} or ${T}.ini${T} | The same configuration as lines of ${T}key = value${T}. |

The menu opens a diagram route with ${T}page:<id>${T}. Title, description, margins, fullscreen, authorization and pagination work as in the other containers.

## Scenario configuration

${SCENARIO_EXAMPLE}

| Key | Meaning |
| --- | --- |
| ${T}diagram${T} | A ${T}.mmd${T} file in the folder of the configuration, or in a subfolder of it. |
| ${T}source${T} | The diagram text written in the configuration. Use it instead of ${T}diagram${T}. |
| ${T}title${T}, ${T}description${T} | Shown when the route itself has no title or description. |
| ${T}playback.stepDurationMs${T} | Time each step stays on screen at speed 1 (100 to 60000). Default 1600. |
| ${T}playback.speeds${T}, ${T}playback.defaultSpeed${T} | Speeds offered to the reader (0.1 to 8) and the one selected first. |
| ${T}playback.autoPlay${T}, ${T}playback.loop${T} | Start playing when the diagram opens; start again after the last step. |
| ${T}scenarios[].outcome${T} | ${T}success${T}, ${T}failure${T} or ${T}neutral${T}. Success and failure show a badge. |
| ${T}steps[].nodes${T} | Node ids as written in the diagram source. |
| ${T}steps[].edges${T} | Connections written as ${T}from->to${T} with those ids. |
| ${T}steps[].selectors${T} | CSS selectors inside the rendered diagram, for diagram types without node ids. |
| ${T}steps[].status${T} | ${T}active${T}, ${T}success${T}, ${T}failure${T} or ${T}warning${T}: the color of the mark. Default ${T}active${T}. |
| ${T}steps[].title${T}, ${T}steps[].description${T}, ${T}steps[].durationMs${T} | The text of the step and its own duration. |
| ${T}details.<node id>${T} | Information of a node: a text, or ${T}title${T} and ${T}text${T}. The node gets a question mark that opens it. |

Steps already shown keep their mark, so the path walked stays visible. Node and edge matching is built for flowcharts; in a sequence diagram ${T}nodes${T} takes participant names, and any diagram type accepts ${T}selectors${T}.

## Information of a node

A node named in ${T}details${T} gets a question mark on its corner. A click, a touch or Enter on the mark opens a dialog in the middle of the
window with the title and the text of that node; the X, Escape or a click outside closes it. Without a ${T}title${T} the dialog uses the text
drawn in the node. A line break in ${T}text${T} is kept, up to 5000 characters per node. The marks are hidden while the diagram is edited and
are left out of the downloaded SVG.

## JavaScript and TypeScript files

${MODULE_EXAMPLE}

A script file is read as data and is never executed. The viewer accepts the object literal of ${T}export default${T}, directly, through one constant or inside a helper call, with strings, numbers, booleans, ${T}null${T}, arrays and objects. Types, imports and comments are ignored. Function calls, variables and template expressions (${T}\${...}${T}) are reported as a problem.

${containerConfigPartsSection("mermaid", "en")}

## Diagrams inside a Markdown page

A fenced block marked ${T}mermaid${T} or ${T}mmd${T} in any Markdown page is drawn as a diagram, with the colors of the active layout and never wider than the page. Its source stays available under the diagram. Use a ${T}routesMmd${T} route when the reader needs zoom, pan, downloads or scenarios.

${FENCE}mermaid
flowchart LR
  A[Write the page] --> B{Diagram needed?}
  B -- yes --> C[Add a mermaid fence]
  B -- no --> D[Publish]
  C --> D
${FENCE}

## Problems in a file

A file that cannot be read, a configuration that is not valid and every invalid value are listed above the diagram, each with the file name and the reason. Valid parts are still rendered. When Mermaid cannot draw the diagram, the container shows the source.

## Examples in this documentation

Open **Diagrams** in the menu:

- ${T}mermaid.mmd${T}: a plain flowchart.
- ${T}mermaid-config.json${T}: a checkout flow with one successful and two failing scenarios, using ${T}mermaid-checkout.mmd${T}.
- ${T}mermaid-config.js${T}: a delivery pipeline written inline, played in a loop.
- ${T}mermaid-config.ts${T}: a typed sign-in flow with subgraphs, using ${T}mermaid-login.mmd${T}.

## Editing a diagram in the page

Set ${T}editable${T} to ${T}true${T} in a route of ${T}routesMmd${T} to let the reader edit its diagram. The container then shows an edit button that opens the editor above the diagram:

${T}${T}${T}json
{ "id": 70, "path": { "en": "docs/flow.mmd" }, "editable": true }
${T}${T}${T}

- **Direction**: top to bottom, left to right, bottom to top or right to left.
- **Blocks**: add, rename and remove blocks, and choose their shape: rectangle, rounded rectangle, start or end, decision, circle, double circle, database, subprocess, preparation, input or output, trapezoid and manual operation. A block keeps the colors of the theme or takes one of six colors, and **Duplicate** adds a copy of it.
- **Connections**: connect two blocks with an arrow, a line without arrow, a dotted arrow, a thick arrow or an arrow at both ends, with an optional text; **Reverse the direction** swaps its ends.
- **Groups**: create named groups and place blocks in them.
- **Source**: the Mermaid text is always editable, for every diagram type. The visual editor covers flowcharts made of blocks, connections and groups; for anything else, edit the source.
- **New diagram** starts a flowchart from one block, and **Restore the original** returns to the published diagram.
- **Undo** and **Redo** go back and forward through the changes; a text typed without a pause is one step.

A flowchart is edited in two modes, chosen at the top of the editor. **Form** lists the blocks, connections and groups in fields. **Drag and create** edits the diagram itself: drag a shape onto the diagram to add a block, drag one block onto another to connect them, or onto an empty area to create a connected block. A click selects a block, a group or a connection, whose fields appear in the editor, and a double click goes to its text. With the diagram focused, Delete removes the selection, Ctrl + D duplicates the selected block, Ctrl + Z undoes, Ctrl + Y redoes (⌘ on macOS) and Esc clears the selection. Blocks are placed by the diagram layout, so they are not moved by hand.

The diagram is drawn again as it changes, and the copy and download buttons use the edited version, so a diagram built in the page is saved as a ${T}.mmd${T} file ready for a route. Nothing is written to the site: the edit lives in the page until it is reloaded. Without ${T}editable${T}, the diagram is read-only.

## Keyboard and pointer

The diagram opens whole and centered, with a margin around it, and stays so as the window changes until you zoom. Drag to move it, or press the arrow buttons over the diagram. Zoom with the buttons, with Ctrl + scroll (⌘ on macOS) or by typing a percentage from 25% to 800% in the zoom field. With the diagram focused, the arrow keys move it, ${T}+${T} and ${T}-${T} zoom, and ${T}0${T} shows the whole diagram again.
`,
  pt: `# Diagramas Mermaid

Mermaid é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio e PDF. Uma rota de diagrama abre em um container no qual o leitor move e amplia o diagrama, lê o código-fonte, copia e baixa como ${T}.mmd${T} ou SVG. Uma rota também pode ter **cenários**: percursos nomeados pelo diagrama, reproduzidos passo a passo com controles de reproduzir, pausar, avançar, reiniciar e velocidade.

Os diagramas acompanham o layout ativo: as cores de superfície, texto, borda e destaque do tema são aplicadas ao diagrama, que é desenhado novamente quando o leitor troca o tema ou o modo claro ou escuro.

## Rotas

Adicione ${T}routesMmd${T}, ${T}menusHeaderMmd${T} e a posição ${T}mmd${T} à configuração de uma versão:

${CONFIG_EXAMPLE}

${T}path${T} tem um arquivo por idioma e define o que a rota exibe:

| Arquivo | Resultado |
| --- | --- |
| ${T}.mmd${T} ou ${T}.mermaid${T} | Apenas o diagrama, com qualquer tipo de diagrama Mermaid. |
| ${T}.json${T} | Uma configuração de cenários. |
| ${T}.js${T}, ${T}.mjs${T} ou ${T}.ts${T} | A mesma configuração como o literal de ${T}export default${T}. |
| ${T}.txt${T} ou ${T}.ini${T} | A mesma configuração como linhas de ${T}chave = valor${T}. |

O menu abre uma rota de diagrama com ${T}page:<id>${T}. Título, descrição, margens, tela cheia, autorização e paginação funcionam como nos demais containers.

## Configuração de cenários

${SCENARIO_EXAMPLE}

| Chave | Significado |
| --- | --- |
| ${T}diagram${T} | Um arquivo ${T}.mmd${T} na pasta da configuração ou em uma subpasta dela. |
| ${T}source${T} | O texto do diagrama escrito na configuração. Use no lugar de ${T}diagram${T}. |
| ${T}title${T}, ${T}description${T} | Exibidos quando a rota não tem título ou descrição próprios. |
| ${T}playback.stepDurationMs${T} | Tempo de cada passo na velocidade 1 (100 a 60000). Padrão 1600. |
| ${T}playback.speeds${T}, ${T}playback.defaultSpeed${T} | Velocidades oferecidas ao leitor (0,1 a 8) e a selecionada inicialmente. |
| ${T}playback.autoPlay${T}, ${T}playback.loop${T} | Iniciar a reprodução ao abrir o diagrama; recomeçar após o último passo. |
| ${T}scenarios[].outcome${T} | ${T}success${T}, ${T}failure${T} ou ${T}neutral${T}. Sucesso e falha exibem um selo. |
| ${T}steps[].nodes${T} | Ids dos nós como escritos no código do diagrama. |
| ${T}steps[].edges${T} | Conexões escritas como ${T}origem->destino${T} com esses ids. |
| ${T}steps[].selectors${T} | Seletores CSS dentro do diagrama desenhado, para tipos de diagrama sem ids de nó. |
| ${T}steps[].status${T} | ${T}active${T}, ${T}success${T}, ${T}failure${T} ou ${T}warning${T}: a cor da marcação. Padrão ${T}active${T}. |
| ${T}steps[].title${T}, ${T}steps[].description${T}, ${T}steps[].durationMs${T} | O texto do passo e a duração própria dele. |
| ${T}details.<id do nó>${T} | Informações de um nó: um texto, ou ${T}title${T} e ${T}text${T}. O nó ganha uma interrogação que as abre. |

Os passos já exibidos mantêm a marcação, de modo que o caminho percorrido continua visível. A correspondência de nós e conexões foi feita para fluxogramas; em um diagrama de sequência, ${T}nodes${T} recebe os nomes dos participantes, e qualquer tipo de diagrama aceita ${T}selectors${T}.

## Informações de um nó

Um nó citado em ${T}details${T} ganha uma interrogação no canto. Um clique, um toque ou Enter na marca abre uma caixa de diálogo no centro da janela
com o título e o texto daquele nó; o X, Esc ou um clique fora a fecham. Sem ${T}title${T}, ela usa o texto desenhado no nó. Uma quebra
de linha em ${T}text${T} é mantida, até 5000 caracteres por nó. As marcas ficam ocultas enquanto o diagrama é editado e não entram no SVG
baixado.

## Arquivos JavaScript e TypeScript

${MODULE_EXAMPLE}

Um arquivo de script é lido como dado e nunca é executado. O visualizador aceita o literal de objeto de ${T}export default${T}, diretamente, por meio de uma constante ou dentro de uma chamada auxiliar, com textos, números, booleanos, ${T}null${T}, listas e objetos. Tipos, importações e comentários são ignorados. Chamadas de função, variáveis e expressões de template (${T}\${...}${T}) são informadas como problema.

${containerConfigPartsSection("mermaid", "pt")}

## Diagramas dentro de uma página Markdown

Um bloco de código marcado como ${T}mermaid${T} ou ${T}mmd${T} em qualquer página Markdown é desenhado como diagrama, com as cores do layout ativo e sem ultrapassar a largura da página. O código-fonte continua disponível abaixo do diagrama. Use uma rota ${T}routesMmd${T} quando o leitor precisar de zoom, movimento, downloads ou cenários.

${FENCE}mermaid
flowchart LR
  A[Escrever a página] --> B{Precisa de diagrama?}
  B -- sim --> C[Adicionar um bloco mermaid]
  B -- não --> D[Publicar]
  C --> D
${FENCE}

## Problemas em um arquivo

Um arquivo que não pode ser lido, uma configuração inválida e cada valor inválido são listados acima do diagrama, com o nome do arquivo e o motivo. As partes válidas continuam sendo exibidas. Quando o Mermaid não consegue desenhar o diagrama, o container exibe o código-fonte.

## Exemplos nesta documentação

Abra **Diagramas** no menu:

- ${T}mermaid.mmd${T}: um fluxograma simples.
- ${T}mermaid-config.json${T}: um fluxo de compra com um cenário de sucesso e dois de falha, usando ${T}mermaid-checkout.mmd${T}.
- ${T}mermaid-config.js${T}: um pipeline de entrega escrito na própria configuração, reproduzido em repetição.
- ${T}mermaid-config.ts${T}: um fluxo de acesso tipado com subgrafos, usando ${T}mermaid-login.mmd${T}.

## Editar um diagrama na página

Defina ${T}editable${T} como ${T}true${T} em uma rota de ${T}routesMmd${T} para permitir que o leitor edite o diagrama. O container passa a mostrar um botão de edição, que abre o editor acima do diagrama:

${T}${T}${T}json
{ "id": 70, "path": { "pt": "docs/fluxo.mmd" }, "editable": true }
${T}${T}${T}

- **Direção**: de cima para baixo, da esquerda para a direita, de baixo para cima ou da direita para a esquerda.
- **Blocos**: adicione, renomeie e remova blocos e escolha a forma: retângulo, retângulo arredondado, início ou fim, decisão, círculo, círculo duplo, banco de dados, subprocesso, preparação, entrada ou saída, trapézio e operação manual. Um bloco mantém as cores do tema ou recebe uma de seis cores, e **Duplicar** adiciona uma cópia dele.
- **Conexões**: ligue dois blocos com seta, linha sem seta, seta pontilhada, seta grossa ou seta nas duas pontas, com um texto opcional; **Inverter a direção** troca as pontas.
- **Grupos**: crie grupos com nome e coloque blocos neles.
- **Código-fonte**: o texto Mermaid é sempre editável, em qualquer tipo de diagrama. O editor visual cobre fluxogramas feitos de blocos, conexões e grupos; para o restante, edite o código-fonte.
- **Novo diagrama** começa um fluxograma com um bloco, e **Restaurar o original** volta ao diagrama publicado.
- **Desfazer** e **Refazer** voltam e avançam pelas alterações; um texto digitado sem pausa é um único passo.

Um fluxograma é editado em dois modos, escolhidos no topo do editor. **Formulário** lista os blocos, as conexões e os grupos em campos. **Arrastar e criar** edita o próprio diagrama: arraste uma forma para o diagrama para adicionar um bloco, arraste um bloco sobre outro para conectá-los, ou para uma área vazia para criar um bloco conectado. Um clique seleciona um bloco, um grupo ou uma conexão, cujos campos aparecem no editor, e um clique duplo vai para o texto. Com o diagrama em foco, Delete remove a seleção, Ctrl + D duplica o bloco selecionado, Ctrl + Z desfaz, Ctrl + Y refaz (⌘ no macOS) e Esc limpa a seleção. Os blocos são posicionados pelo layout do diagrama, por isso não são movidos à mão.

O diagrama é redesenhado a cada alteração, e os botões de copiar e baixar usam a versão editada: um diagrama criado na página é salvo como um arquivo ${T}.mmd${T} pronto para uma rota. Nada é gravado no site: a edição existe na página até ela ser recarregada. Sem ${T}editable${T}, o diagrama é somente leitura.

## Teclado e ponteiro

O diagrama abre inteiro e centralizado, com uma margem em volta, e continua assim quando a janela muda, até você ampliar ou reduzir. Arraste para movê-lo, ou use os botões de seta sobre o diagrama. Amplie com os botões, com Ctrl + rolagem (⌘ no macOS) ou digitando uma porcentagem de 25% a 800% no campo de zoom. Com o diagrama em foco, as setas movem, ${T}+${T} e ${T}-${T} ampliam e reduzem, e ${T}0${T} mostra o diagrama inteiro de novo.
`,
  es: `# Diagramas Mermaid

Mermaid es un tipo de contenido propio, junto a Markdown, HTML, código fuente, vídeo, audio y PDF. Una ruta de diagrama se abre en un contenedor donde el lector mueve y amplía el diagrama, lee su código fuente, lo copia y lo descarga como ${T}.mmd${T} o SVG. Una ruta también puede tener **escenarios**: recorridos con nombre por el diagrama, reproducidos paso a paso con controles de reproducir, pausar, avanzar, reiniciar y velocidad.

Los diagramas siguen el diseño activo: los colores de superficie, texto, borde y acento del tema se aplican al diagrama, que se dibuja de nuevo cuando el lector cambia el tema o el modo claro u oscuro.

## Rutas

Añade ${T}routesMmd${T}, ${T}menusHeaderMmd${T} y la posición ${T}mmd${T} a la configuración de una versión:

${CONFIG_EXAMPLE}

${T}path${T} tiene un archivo por idioma y define lo que muestra la ruta:

| Archivo | Resultado |
| --- | --- |
| ${T}.mmd${T} o ${T}.mermaid${T} | Solo el diagrama, con cualquier tipo de diagrama Mermaid. |
| ${T}.json${T} | Una configuración de escenarios. |
| ${T}.js${T}, ${T}.mjs${T} o ${T}.ts${T} | La misma configuración como el literal de ${T}export default${T}. |
| ${T}.txt${T} o ${T}.ini${T} | La misma configuración como líneas de ${T}clave = valor${T}. |

El menú abre una ruta de diagrama con ${T}page:<id>${T}. Título, descripción, márgenes, pantalla completa, autorización y paginación funcionan como en los demás contenedores.

## Configuración de escenarios

${SCENARIO_EXAMPLE}

| Clave | Significado |
| --- | --- |
| ${T}diagram${T} | Un archivo ${T}.mmd${T} en la carpeta de la configuración o en una subcarpeta de ella. |
| ${T}source${T} | El texto del diagrama escrito en la configuración. Úsalo en lugar de ${T}diagram${T}. |
| ${T}title${T}, ${T}description${T} | Se muestran cuando la ruta no tiene título o descripción propios. |
| ${T}playback.stepDurationMs${T} | Tiempo de cada paso a velocidad 1 (100 a 60000). Valor por defecto 1600. |
| ${T}playback.speeds${T}, ${T}playback.defaultSpeed${T} | Velocidades ofrecidas al lector (0,1 a 8) y la seleccionada al inicio. |
| ${T}playback.autoPlay${T}, ${T}playback.loop${T} | Iniciar la reproducción al abrir el diagrama; volver a empezar tras el último paso. |
| ${T}scenarios[].outcome${T} | ${T}success${T}, ${T}failure${T} o ${T}neutral${T}. Éxito y fallo muestran una insignia. |
| ${T}steps[].nodes${T} | Ids de los nodos tal como están escritos en el código del diagrama. |
| ${T}steps[].edges${T} | Conexiones escritas como ${T}origen->destino${T} con esos ids. |
| ${T}steps[].selectors${T} | Selectores CSS dentro del diagrama dibujado, para tipos de diagrama sin ids de nodo. |
| ${T}steps[].status${T} | ${T}active${T}, ${T}success${T}, ${T}failure${T} o ${T}warning${T}: el color de la marca. Valor por defecto ${T}active${T}. |
| ${T}steps[].title${T}, ${T}steps[].description${T}, ${T}steps[].durationMs${T} | El texto del paso y su propia duración. |
| ${T}details.<id del nodo>${T} | Información de un nodo: un texto, o ${T}title${T} y ${T}text${T}. El nodo recibe un signo de interrogación que la abre. |

Los pasos ya mostrados conservan su marca, de modo que el camino recorrido sigue visible. La correspondencia de nodos y conexiones está hecha para diagramas de flujo; en un diagrama de secuencia, ${T}nodes${T} recibe los nombres de los participantes, y cualquier tipo de diagrama acepta ${T}selectors${T}.

## Información de un nodo

Un nodo nombrado en ${T}details${T} recibe un signo de interrogación en su esquina. Un clic, un toque o Enter sobre la marca abre un cuadro de diálogo
en el centro de la ventana con el título y el texto de ese nodo; la X, Escape o un clic fuera lo cierran. Sin ${T}title${T}, el cuadro usa
el texto dibujado en el nodo. Un salto de línea en ${T}text${T} se conserva, hasta 5000 caracteres por nodo. Las marcas se ocultan mientras
se edita el diagrama y no entran en el SVG descargado.

## Archivos JavaScript y TypeScript

${MODULE_EXAMPLE}

Un archivo de script se lee como dato y nunca se ejecuta. El visor acepta el literal de objeto de ${T}export default${T}, directamente, mediante una constante o dentro de una llamada auxiliar, con textos, números, booleanos, ${T}null${T}, listas y objetos. Los tipos, las importaciones y los comentarios se ignoran. Las llamadas a funciones, las variables y las expresiones de plantilla (${T}\${...}${T}) se informan como problema.

${containerConfigPartsSection("mermaid", "es")}

## Diagramas dentro de una página Markdown

Un bloque de código marcado como ${T}mermaid${T} o ${T}mmd${T} en cualquier página Markdown se dibuja como diagrama, con los colores del diseño activo y sin superar el ancho de la página. El código fuente sigue disponible debajo del diagrama. Use una ruta ${T}routesMmd${T} cuando el lector necesite zoom, desplazamiento, descargas o escenarios.

${FENCE}mermaid
flowchart LR
  A[Escribir la página] --> B{¿Necesita un diagrama?}
  B -- sí --> C[Agregar un bloque mermaid]
  B -- no --> D[Publicar]
  C --> D
${FENCE}

## Problemas en un archivo

Un archivo que no se puede leer, una configuración no válida y cada valor no válido se enumeran sobre el diagrama, con el nombre del archivo y el motivo. Las partes válidas se siguen mostrando. Cuando Mermaid no puede dibujar el diagrama, el contenedor muestra el código fuente.

## Ejemplos en esta documentación

Abre **Diagramas** en el menú:

- ${T}mermaid.mmd${T}: un diagrama de flujo simple.
- ${T}mermaid-config.json${T}: un flujo de compra con un escenario de éxito y dos de fallo, que usa ${T}mermaid-checkout.mmd${T}.
- ${T}mermaid-config.js${T}: un pipeline de entrega escrito en la propia configuración, reproducido en bucle.
- ${T}mermaid-config.ts${T}: un flujo de acceso tipado con subgrafos, que usa ${T}mermaid-login.mmd${T}.

## Editar un diagrama en la página

Define ${T}editable${T} como ${T}true${T} en una ruta de ${T}routesMmd${T} para permitir que el lector edite el diagrama. El contenedor muestra entonces un botón de edición, que abre el editor encima del diagrama:

${T}${T}${T}json
{ "id": 70, "path": { "es": "docs/flujo.mmd" }, "editable": true }
${T}${T}${T}

- **Dirección**: de arriba abajo, de izquierda a derecha, de abajo arriba o de derecha a izquierda.
- **Bloques**: añade, renombra y quita bloques y elige su forma: rectángulo, rectángulo redondeado, inicio o fin, decisión, círculo, círculo doble, base de datos, subproceso, preparación, entrada o salida, trapecio y operación manual. Un bloque mantiene los colores del tema o toma uno de seis colores, y **Duplicar** añade una copia.
- **Conexiones**: une dos bloques con una flecha, una línea sin flecha, una flecha punteada, una flecha gruesa o una flecha en ambos extremos, con un texto opcional; **Invertir la dirección** intercambia sus extremos.
- **Grupos**: crea grupos con nombre y coloca bloques en ellos.
- **Código fuente**: el texto Mermaid siempre es editable, en cualquier tipo de diagrama. El editor visual cubre diagramas de flujo hechos de bloques, conexiones y grupos; para lo demás, edita el código fuente.
- **Nuevo diagrama** empieza un diagrama de flujo con un bloque, y **Restaurar el original** vuelve al diagrama publicado.
- **Deshacer** y **Rehacer** retroceden y avanzan por los cambios; un texto escrito sin pausa es un solo paso.

Un diagrama de flujo se edita en dos modos, que se eligen en la parte superior del editor. **Formulario** lista los bloques, las conexiones y los grupos en campos. **Arrastrar y crear** edita el propio diagrama: arrastra una forma al diagrama para añadir un bloque, arrastra un bloque sobre otro para conectarlos, o a un área vacía para crear un bloque conectado. Un clic selecciona un bloque, un grupo o una conexión, cuyos campos aparecen en el editor, y un doble clic va a su texto. Con el diagrama enfocado, Supr quita la selección, Ctrl + D duplica el bloque seleccionado, Ctrl + Z deshace, Ctrl + Y rehace (⌘ en macOS) y Esc limpia la selección. Los bloques los coloca el diseño del diagrama, por eso no se mueven a mano.

El diagrama se dibuja de nuevo con cada cambio, y los botones de copiar y descargar usan la versión editada: un diagrama creado en la página se guarda como un archivo ${T}.mmd${T} listo para una ruta. Nada se escribe en el sitio: la edición vive en la página hasta que se recarga. Sin ${T}editable${T}, el diagrama es de solo lectura.

## Teclado y puntero

El diagrama se abre entero y centrado, con un margen alrededor, y sigue así cuando la ventana cambia, hasta que amplías o reduces. Arrastra para moverlo, o usa los botones de flecha sobre el diagrama. Amplía con los botones, con Ctrl + desplazamiento (⌘ en macOS) o escribiendo un porcentaje del 25% al 800% en el campo de zoom. Con el diagrama enfocado, las flechas lo mueven, ${T}+${T} y ${T}-${T} amplían y reducen, y ${T}0${T} muestra de nuevo el diagrama entero.
`,
};
