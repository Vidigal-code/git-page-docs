/** A theme with a look and an entrance of its own; what it leaves out it takes from the page. */
const LOOK_EXAMPLE = JSON.stringify({
  id: "harbor-dark",
  name: "Harbor Dark",
  mode: "dark",
  supportsLightAndDarkModes: true,
  supportsLightAndDarkModesReference: "harbor",
  colors: {
    background: "#0B1220", cardBackground: "#121C2F", cardBorder: "#2B3A55",
    text: "#E6EDF7", textSecondary: "#A9B8D0", primary: "#3B82F6", secondary: "#2DD4BF",
    success: "#34D399", error: "#FB7185",
  },
  typography: { fontFamily: "Georgia, serif", fontSize: { base: "1.05rem" } },
  components: { card: { borderRadius: "10px", padding: "32px" }, footer: { backgroundColor: "#0E1A30" } },
  animations: {
    transitionDuration: "0.3s",
    containers: { enabled: true, effect: "rise", duration: 0.6, delay: 0, distance: 24, ease: "soft" },
  },
}, null, 2);

const FRAMES_EXAMPLE = JSON.stringify({
  animations: {
    containers: {
      enabled: true, duration: 0.8,
      frames: [{ y: 60, scale: 0.94, opacity: 0 }, { at: 0.7, y: -8 }, { at: 1 }],
    },
  },
  backgroundEffects: {
    enabled: true,
    layers: [{
      id: "bubbles", kind: "orbs", count: 12, opacity: 0.4, size: { min: 12, max: 48 }, duration: { min: 8, max: 16 },
      frames: [{ y: 20, scale: 0.6, opacity: 0 }, { at: 0.5, rotate: 45 }, { y: -20, rotate: 90, scale: 0.6, opacity: 0 }],
    }],
  },
}, null, 2);

export const THEME_LOOK_DOCS = {
  en: `## A theme of your own

A theme is one JSON file with its colors, its texts, its components and its motion. Make it in the documentation studio, which draws each change at once, or by hand from a copy of a template:

\`\`\`json
${LOOK_EXAMPLE}
\`\`\`

| Group | What it draws |
| --- | --- |
| \`colors\` | \`background\`, \`cardBackground\` and \`cardBorder\` are the surfaces; \`text\` and \`textSecondary\`, what is read; \`primary\` and \`secondary\`, the buttons, the links and what is chosen; \`success\` and \`error\`, what went well and what failed, such as a text that was copied or a message of the chat, made lighter or darker where they would not be read on the page |
| \`typography\` | \`fontFamily\`, and \`fontSize\` with \`small\`, \`base\`, \`medium\`, \`large\` and \`xlarge\`: from the smallest text to the title of a page |
| \`components.header\`, \`components.footer\` | \`height\`, \`backgroundColor\` and a line: \`borderBottom\` for the header and \`borderTop\` for the footer. The texts of a footer with a background of its own stay readable on it |
| \`components.card\` | \`borderRadius\`, \`padding\` and \`boxShadow\` of what a content is read on |
| \`components.button\`, \`components.select\` | \`borderRadius\`, \`padding\`, \`border\` and \`hoverGlow\` of a button; a select also has \`backgroundColor\`, \`textAlign\`, \`iconColor\`, \`hoverBorderColor\`, \`focusBorderColor\` and \`focusGlow\` |
| \`components.checkbox\` | \`width\`, \`height\`, \`borderRadius\`, \`accentColor\`, \`checkMarkColor\`, \`borderColor\` and \`hoverBorderColor\` of the box of a task in a list |
| \`animations\` | \`transitionDuration\` of the controls; \`enableGlow\`, the light around a control that is pointed at; \`enableTypingEffect\`, which writes the title of a page letter by letter; \`containers\`, how the containers enter |
| \`backgroundEffects\` | The animated background, described below |

The page has a look of its own for the texts, the measures and the controls, and the official templates describe it. An option that says what those templates say keeps that look, and one that says something else is drawn with what it says. A value a stylesheet would not take, such as a text with \`;\` or \`url()\`, is left out. The Modern style keeps its own settings for the header, the footer, the cards and the controls.

### How the containers enter

\`animations.containers\` moves the containers when a page opens. It is off until a theme turns it on:

| Option | Values and behavior |
| --- | --- |
| \`enabled\` | \`true\` or \`false\`; default \`false\`. |
| \`effect\` | \`rise\` (the default) comes from below, \`slide\` from the left, \`zoom\` from a smaller size and \`fade\` only appears. |
| \`duration\` / \`delay\` | Seconds: \`0.05\` to \`5\`, default \`0.6\`; and \`0\` to \`5\`, default \`0\`. |
| \`distance\` | How far it travels, from \`0\` to \`400\`, default \`24\`: pixels for \`rise\` and \`slide\`, percent of the size for \`zoom\`. |
| \`ease\` | \`soft\` (the default), \`linear\`, \`easeIn\`, \`easeOut\` or \`easeInOut\`. |
| \`frames\` | A movement written frame by frame, in place of \`effect\` and \`distance\`. |

### A motion written frame by frame

\`frames\` writes a movement as a list of 2 to 24 moments. It is accepted by \`animations.containers\` and by each layer of \`backgroundEffects\`, where it takes the place of \`travel\`:

\`\`\`json
${FRAMES_EXAMPLE}
\`\`\`

| Field of a frame | Values and behavior |
| --- | --- |
| \`at\` | The moment, from \`0\`, the start, to \`1\`, the end. Frames that say none are spread evenly. |
| \`x\`, \`y\` | How far from its place it is: pixels for a container, and percent of the width and of the height of the screen for a layer (−200 to 200). Default \`0\`. |
| \`rotate\` | Degrees, from −1080 to 1080. Default \`0\`. |
| \`scale\` | From \`0\` to \`8\`; default \`1\`, its own size. |
| \`opacity\` | From \`0\` to \`1\`; default \`1\`. In a layer it is a share of the opacity of the layer. |

A list with fewer than two frames is left out, and what it would move goes on as it does without it. A container ends in its own place, whatever its last frame says. Nothing of this moves for a reader who asked for reduced motion.
`,
  pt: `## Um tema seu

Um tema é um arquivo JSON com as cores, os textos, os componentes e o movimento. Crie no estúdio da documentação, que desenha cada mudança na hora, ou à mão, a partir da cópia de um template:

\`\`\`json
${LOOK_EXAMPLE}
\`\`\`

| Grupo | O que desenha |
| --- | --- |
| \`colors\` | \`background\`, \`cardBackground\` e \`cardBorder\` são as superfícies; \`text\` e \`textSecondary\`, o que é lido; \`primary\` e \`secondary\`, os botões, os links e o que está escolhido; \`success\` e \`error\`, o que deu certo e o que falhou, como um texto copiado ou uma mensagem do chat, mais claros ou mais escuros onde não seriam lidos na página |
| \`typography\` | \`fontFamily\`, e \`fontSize\` com \`small\`, \`base\`, \`medium\`, \`large\` e \`xlarge\`: do menor texto ao título de uma página |
| \`components.header\`, \`components.footer\` | \`height\`, \`backgroundColor\` e uma linha: \`borderBottom\` no cabeçalho e \`borderTop\` no rodapé. Os textos de um rodapé com fundo próprio continuam legíveis sobre ele |
| \`components.card\` | \`borderRadius\`, \`padding\` e \`boxShadow\` de onde um conteúdo é lido |
| \`components.button\`, \`components.select\` | \`borderRadius\`, \`padding\`, \`border\` e \`hoverGlow\` de um botão; uma seleção também tem \`backgroundColor\`, \`textAlign\`, \`iconColor\`, \`hoverBorderColor\`, \`focusBorderColor\` e \`focusGlow\` |
| \`components.checkbox\` | \`width\`, \`height\`, \`borderRadius\`, \`accentColor\`, \`checkMarkColor\`, \`borderColor\` e \`hoverBorderColor\` da caixa de uma tarefa em uma lista |
| \`animations\` | \`transitionDuration\` dos controles; \`enableGlow\`, a luz em volta de um controle apontado; \`enableTypingEffect\`, que escreve o título de uma página letra por letra; \`containers\`, como os containers entram |
| \`backgroundEffects\` | O fundo animado, descrito abaixo |

A página tem uma aparência própria para os textos, as medidas e os controles, e os templates oficiais a descrevem. Uma opção que diz o mesmo que esses templates mantém essa aparência, e uma que diz outra coisa é desenhada com o que diz. Um valor que uma folha de estilos não aceitaria, como um texto com \`;\` ou \`url()\`, fica de fora. O estilo Modern mantém as próprias configurações para o cabeçalho, o rodapé, os cartões e os controles.

### Como os containers entram

\`animations.containers\` move os containers quando uma página abre. Fica desligado até um tema ligar:

| Opção | Valores e comportamento |
| --- | --- |
| \`enabled\` | \`true\` ou \`false\`; padrão \`false\`. |
| \`effect\` | \`rise\` (o padrão) vem de baixo, \`slide\` da esquerda, \`zoom\` de um tamanho menor e \`fade\` só aparece. |
| \`duration\` / \`delay\` | Segundos: de \`0.05\` a \`5\`, padrão \`0.6\`; e de \`0\` a \`5\`, padrão \`0\`. |
| \`distance\` | Quanto percorre, de \`0\` a \`400\`, padrão \`24\`: pixels em \`rise\` e \`slide\`, porcentagem do tamanho em \`zoom\`. |
| \`ease\` | \`soft\` (o padrão), \`linear\`, \`easeIn\`, \`easeOut\` ou \`easeInOut\`. |
| \`frames\` | Um movimento escrito quadro a quadro, no lugar de \`effect\` e \`distance\`. |

### Um movimento escrito quadro a quadro

\`frames\` escreve um movimento como uma lista de 2 a 24 momentos. É aceito em \`animations.containers\` e em cada camada de \`backgroundEffects\`, onde fica no lugar de \`travel\`:

\`\`\`json
${FRAMES_EXAMPLE}
\`\`\`

| Campo de um quadro | Valores e comportamento |
| --- | --- |
| \`at\` | O momento, de \`0\`, o começo, a \`1\`, o fim. Quadros que não dizem são distribuídos por igual. |
| \`x\`, \`y\` | A distância do lugar: pixels em um container, e porcentagem da largura e da altura da tela em uma camada (−200 a 200). Padrão \`0\`. |
| \`rotate\` | Graus, de −1080 a 1080. Padrão \`0\`. |
| \`scale\` | De \`0\` a \`8\`; padrão \`1\`, o próprio tamanho. |
| \`opacity\` | De \`0\` a \`1\`; padrão \`1\`. Em uma camada, é uma parte da opacidade da camada. |

Uma lista com menos de dois quadros fica de fora, e o que ela moveria segue como sem ela. Um container termina no próprio lugar, diga o que disser o último quadro. Nada disso se move para quem pediu movimento reduzido.
`,
  es: `## Un tema propio

Un tema es un archivo JSON con sus colores, sus textos, sus componentes y su movimiento. Créalo en el estudio de la documentación, que dibuja cada cambio al momento, o a mano, a partir de la copia de un template:

\`\`\`json
${LOOK_EXAMPLE}
\`\`\`

| Grupo | Qué dibuja |
| --- | --- |
| \`colors\` | \`background\`, \`cardBackground\` y \`cardBorder\` son las superficies; \`text\` y \`textSecondary\`, lo que se lee; \`primary\` y \`secondary\`, los botones, los enlaces y lo que está elegido; \`success\` y \`error\`, lo que salió bien y lo que falló, como un texto copiado o un mensaje del chat, más claros o más oscuros donde no se leerían en la página |
| \`typography\` | \`fontFamily\`, y \`fontSize\` con \`small\`, \`base\`, \`medium\`, \`large\` y \`xlarge\`: del texto más pequeño al título de una página |
| \`components.header\`, \`components.footer\` | \`height\`, \`backgroundColor\` y una línea: \`borderBottom\` en el encabezado y \`borderTop\` en el pie. Los textos de un pie con fondo propio siguen siendo legibles sobre él |
| \`components.card\` | \`borderRadius\`, \`padding\` y \`boxShadow\` de donde se lee un contenido |
| \`components.button\`, \`components.select\` | \`borderRadius\`, \`padding\`, \`border\` y \`hoverGlow\` de un botón; una selección también tiene \`backgroundColor\`, \`textAlign\`, \`iconColor\`, \`hoverBorderColor\`, \`focusBorderColor\` y \`focusGlow\` |
| \`components.checkbox\` | \`width\`, \`height\`, \`borderRadius\`, \`accentColor\`, \`checkMarkColor\`, \`borderColor\` y \`hoverBorderColor\` de la casilla de una tarea en una lista |
| \`animations\` | \`transitionDuration\` de los controles; \`enableGlow\`, la luz alrededor de un control señalado; \`enableTypingEffect\`, que escribe el título de una página letra a letra; \`containers\`, cómo entran los contenedores |
| \`backgroundEffects\` | El fondo animado, descrito más abajo |

La página tiene un aspecto propio para los textos, las medidas y los controles, y los templates oficiales lo describen. Una opción que dice lo mismo que esos templates conserva ese aspecto, y una que dice otra cosa se dibuja con lo que dice. Un valor que una hoja de estilos no aceptaría, como un texto con \`;\` o \`url()\`, queda fuera. El estilo Modern conserva sus propios ajustes para el encabezado, el pie, las tarjetas y los controles.

### Cómo entran los contenedores

\`animations.containers\` mueve los contenedores cuando se abre una página. Está desactivado hasta que un tema lo activa:

| Opción | Valores y comportamiento |
| --- | --- |
| \`enabled\` | \`true\` o \`false\`; predeterminado \`false\`. |
| \`effect\` | \`rise\` (el predeterminado) viene de abajo, \`slide\` de la izquierda, \`zoom\` de un tamaño menor y \`fade\` solo aparece. |
| \`duration\` / \`delay\` | Segundos: de \`0.05\` a \`5\`, predeterminado \`0.6\`; y de \`0\` a \`5\`, predeterminado \`0\`. |
| \`distance\` | Cuánto recorre, de \`0\` a \`400\`, predeterminado \`24\`: píxeles en \`rise\` y \`slide\`, porcentaje del tamaño en \`zoom\`. |
| \`ease\` | \`soft\` (el predeterminado), \`linear\`, \`easeIn\`, \`easeOut\` o \`easeInOut\`. |
| \`frames\` | Un movimiento escrito cuadro a cuadro, en lugar de \`effect\` y \`distance\`. |

### Un movimiento escrito cuadro a cuadro

\`frames\` escribe un movimiento como una lista de 2 a 24 momentos. Lo aceptan \`animations.containers\` y cada capa de \`backgroundEffects\`, donde ocupa el lugar de \`travel\`:

\`\`\`json
${FRAMES_EXAMPLE}
\`\`\`

| Campo de un cuadro | Valores y comportamiento |
| --- | --- |
| \`at\` | El momento, de \`0\`, el comienzo, a \`1\`, el final. Los cuadros que no lo dicen se reparten por igual. |
| \`x\`, \`y\` | La distancia a su lugar: píxeles en un contenedor, y porcentaje del ancho y del alto de la pantalla en una capa (−200 a 200). Predeterminado \`0\`. |
| \`rotate\` | Grados, de −1080 a 1080. Predeterminado \`0\`. |
| \`scale\` | De \`0\` a \`8\`; predeterminado \`1\`, su propio tamaño. |
| \`opacity\` | De \`0\` a \`1\`; predeterminado \`1\`. En una capa es una parte de la opacidad de la capa. |

Una lista con menos de dos cuadros queda fuera, y lo que movería sigue como sin ella. Un contenedor termina en su propio lugar, diga lo que diga el último cuadro. Nada de esto se mueve para quien pidió movimiento reducido.
`,
};
