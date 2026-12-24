import { getModernStyleDefaults } from "../data/modern-style.mjs";

const EXAMPLE = JSON.stringify({
    site: {
        containerMode: {
            defaultMode: "modern",
            modern: {
                header: { shadow: "none", borderWidth: "1px" },
                menu: { width: "280px", itemActiveColor: "var(--secondary)" },
                heading: { h1Size: "2.25rem" },
            },
        },
    },
}, null, 2);

/** Every setting of the style with what it starts as, one row for each. */
const STARTING_VALUES = Object.entries(getModernStyleDefaults())
    .flatMap(([group, settings]) => Object.entries(settings).map(([key, value]) => `| \`${group}.${key}\` | \`${value}\` |`))
    .join("\n");

const PALETTE = "`var(--primary)`, `var(--secondary)`, `var(--text)`, `var(--text-secondary)`, `var(--background)`, `var(--card-background)`, `var(--card-border)`";
const READABLE = "`var(--markdown-text)`, `var(--markdown-muted)`, `var(--markdown-link)`";

export const MODERN_STYLE_DOCS = {
    en: `## Modern container style

The Modern style draws the same documentation as a flat page: one surface for the page, the header and the menu, fine lines instead of boxes, a reading column with larger headings and a heading outline marked by a line at its side. What is read keeps the width and the place the Classic style gives it, and the menu opens over the page as it does there, so changing the style moves nothing. Nothing of the Classic style changes. Choose the style a site starts with in \`site.containerMode.defaultMode\`, let readers choose it, or allow one style alone with \`site.containerMode.allowedModes\` (see \`containerMode\` above).

Every measure, color and switch of the Modern style is a setting under \`site.containerMode.modern\`, in one group for each part of the page. A setting that is left out keeps what it starts as, so a site writes only what it changes:

\`\`\`json
${EXAMPLE}
\`\`\`

| Group | What it draws |
| --- | --- |
| \`page\` | The page behind everything, its typeface, and the width, the text size and the line height of what is read. \`contentPadding\` is the room around the content on screens wider than 1024 CSS pixels. \`contentMaxWidth\` and \`contentPadding\` start as the Classic style has them |
| \`header\` | The bar at the top: its surface, the line under it, its shadow, its padding and \`blur\`, which blurs what scrolls behind it (\`0px\` draws no blur). It is as wide as \`page.contentMaxWidth\` says, and at least 960 CSS pixels where the window has them, so its controls stay in one row |
| \`control\` | The buttons of the header, of the menu and of a content (copy, download, fullscreen). \`radius\` rounds every button and field of the site |
| \`menu\` | The menu and its entries, with \`itemGap\` between them. The menu opens over the page, as in the Classic style; \`docked: true\` keeps it beside the page on screens wider than 1024 CSS pixels, which moves what is read to the side, and \`openOnLoad\` shows a docked menu when the page loads |
| \`container\` | What a content is read on: surface, border, rounding, shadow and padding |
| \`surface\` | The cards of downloads, links and covers, the pictures and the players |
| \`guide\` | The heading outline: the line at its side, its text and the entry being read. \`alignment\` sets its entries at the \`left\`, the \`center\` or the \`right\` when neither the route nor the site says (\`routeGuideBrandAlignment\`), the line stands at the side the entries are aligned to (none is drawn when they are centered), and \`markerWidth\` draws a bar beside the entry being read |
| \`breadcrumb\` | The way from the home page to the page being read |
| \`navigation\` | The buttons to the previous and the next document, of a paginated container and back to the top |
| \`heading\`, \`link\`, \`code\`, \`table\`, \`quote\`, \`alert\` | What a Markdown document is drawn with: headings, links, code, tables, quotes and the notes that start with \`[!NOTE]\` |
| \`footer\` | The bar at the bottom |

Values are written as a stylesheet writes them:

- **A measure** has a unit (\`12px\`, \`0.4rem\`, \`50%\`) or is \`0\`, and can be worked out with \`calc()\`, \`min()\`, \`max()\` or \`clamp()\`. A padding takes one to four measures, and the room it leaves at each side is at most 8% of the window, so a look chosen on a wide screen keeps the text readable on a phone.
- **A color** is a code (\`#1f2328\`), a name, a function such as \`rgb()\` or \`color-mix()\`, or a color of the theme: ${PALETTE}. A background also takes a gradient.
- **A shadow** is \`none\` or one or more shadows.
- \`fontFamily\` lists the names of typefaces with no quotes; \`lineHeight\` is a number from 1 to 3 and a font weight a number from 100 to 900.
- \`itemAlignment\` and \`alignment\` are \`left\`, \`center\` or \`right\`; \`decoration\` and \`hoverDecoration\` are \`none\` or \`underline\`; \`tint\` is a percentage.

A value that is none of these (a text with \`;\`, quotes or \`url()\`, a measure with no unit) is ignored, and the setting keeps what it starts as. The text colors start as the ones the theme keeps readable on its reading surface (${READABLE}); links start underlined, so they are told apart from the text by more than their color.

What every setting starts as:

| Setting | Starts as |
| --- | --- |
${STARTING_VALUES}
`,
    pt: `## Estilo Modern dos containers

O estilo Modern desenha a mesma documentação como uma página plana: uma única superfície para a página, o cabeçalho e o menu, linhas finas no lugar de caixas, uma coluna de leitura com títulos maiores e um sumário marcado por uma linha lateral. O que é lido mantém a largura e o lugar que o estilo Classic lhe dá, e o menu abre por cima da página como nele: trocar de estilo não move nada. Nada do estilo Classic muda. Escolha o estilo em que o site começa com \`site.containerMode.defaultMode\`, deixe o leitor escolher ou permita um só estilo com \`site.containerMode.allowedModes\` (veja \`containerMode\` acima).

Cada medida, cor e chave do estilo Modern é uma configuração em \`site.containerMode.modern\`, em um grupo para cada parte da página. Uma configuração omitida mantém o valor inicial; o site escreve apenas o que altera:

\`\`\`json
${EXAMPLE}
\`\`\`

| Grupo | O que desenha |
| --- | --- |
| \`page\` | A página atrás de tudo, a fonte, e a largura, o tamanho do texto e a altura de linha do que é lido. \`contentPadding\` é o espaço em volta do conteúdo em telas com mais de 1024 pixels CSS. \`contentMaxWidth\` e \`contentPadding\` começam como o estilo Classic os tem |
| \`header\` | A barra do topo: superfície, linha inferior, sombra, espaçamento e \`blur\`, que desfoca o que rola atrás dela (\`0px\` não desenha desfoque). Tem a largura de \`page.contentMaxWidth\`, e no mínimo 960 pixels CSS quando a janela os tem, para os controles ficarem em uma linha só |
| \`control\` | Os botões do cabeçalho, do menu e de um conteúdo (copiar, baixar, tela cheia). \`radius\` arredonda todos os botões e campos do site |
| \`menu\` | O menu e seus itens, com \`itemGap\` entre eles. O menu abre por cima da página, como no estilo Classic; \`docked: true\` o mantém ao lado da página em telas com mais de 1024 pixels CSS, o que desloca o que é lido para o lado, e \`openOnLoad\` mostra o menu fixo quando a página carrega |
| \`container\` | Onde um conteúdo é lido: superfície, borda, arredondamento, sombra e espaçamento |
| \`surface\` | Os cartões de downloads, links e capas, as imagens e os players |
| \`guide\` | O sumário de títulos: a linha lateral, o texto e o item que está sendo lido. \`alignment\` coloca os itens à esquerda (\`left\`), no centro (\`center\`) ou à direita (\`right\`) quando nem a rota nem o site definem (\`routeGuideBrandAlignment\`), a linha fica do lado em que os itens estão alinhados (nenhuma é desenhada quando estão no centro), e \`markerWidth\` desenha uma barra ao lado do item que está sendo lido |
| \`breadcrumb\` | O caminho da página inicial até a página que está sendo lida |
| \`navigation\` | Os botões de documento anterior e próximo, de um container paginado e de voltar ao topo |
| \`heading\`, \`link\`, \`code\`, \`table\`, \`quote\`, \`alert\` | Como um documento Markdown é desenhado: títulos, links, código, tabelas, citações e as notas que começam com \`[!NOTE]\` |
| \`footer\` | A barra do rodapé |

Os valores são escritos como em uma folha de estilos:

- **Uma medida** tem unidade (\`12px\`, \`0.4rem\`, \`50%\`) ou é \`0\`, e pode ser calculada com \`calc()\`, \`min()\`, \`max()\` ou \`clamp()\`. Um espaçamento aceita de uma a quatro medidas, e o espaço que deixa em cada lado é no máximo 8% da janela, para que um visual escolhido em uma tela larga mantenha o texto legível no celular.
- **Uma cor** é um código (\`#1f2328\`), um nome, uma função como \`rgb()\` ou \`color-mix()\`, ou uma cor do tema: ${PALETTE}. Um fundo também aceita um gradiente.
- **Uma sombra** é \`none\` ou uma ou mais sombras.
- \`fontFamily\` lista os nomes das fontes sem aspas; \`lineHeight\` é um número de 1 a 3 e um peso de fonte é um número de 100 a 900.
- \`itemAlignment\` e \`alignment\` são \`left\`, \`center\` ou \`right\`; \`decoration\` e \`hoverDecoration\` são \`none\` ou \`underline\`; \`tint\` é uma porcentagem.

Um valor que não seja um desses (um texto com \`;\`, aspas ou \`url()\`, uma medida sem unidade) é ignorado, e a configuração mantém o valor inicial. As cores de texto começam como as que o tema mantém legíveis na superfície de leitura (${READABLE}); os links começam sublinhados, para não se distinguirem do texto apenas pela cor.

Valor inicial de cada configuração:

| Configuração | Valor inicial |
| --- | --- |
${STARTING_VALUES}
`,
    es: `## Estilo Modern de los contenedores

El estilo Modern dibuja la misma documentación como una página plana: una sola superficie para la página, la cabecera y el menú, líneas finas en lugar de cajas, una columna de lectura con títulos más grandes y un índice marcado por una línea lateral. Lo que se lee mantiene el ancho y el lugar que le da el estilo Classic, y el menú se abre sobre la página como en él: cambiar de estilo no mueve nada. Nada del estilo Classic cambia. Elige el estilo con el que empieza el sitio en \`site.containerMode.defaultMode\`, deja que el lector lo elija o permite un solo estilo con \`site.containerMode.allowedModes\` (consulta \`containerMode\` arriba).

Cada medida, color e interruptor del estilo Modern es un ajuste en \`site.containerMode.modern\`, en un grupo para cada parte de la página. Un ajuste omitido conserva su valor inicial; el sitio escribe solo lo que cambia:

\`\`\`json
${EXAMPLE}
\`\`\`

| Grupo | Qué dibuja |
| --- | --- |
| \`page\` | La página detrás de todo, la tipografía, y el ancho, el tamaño del texto y el interlineado de lo que se lee. \`contentPadding\` es el espacio alrededor del contenido en pantallas de más de 1024 píxeles CSS. \`contentMaxWidth\` y \`contentPadding\` empiezan como los tiene el estilo Classic |
| \`header\` | La barra superior: superficie, línea inferior, sombra, espaciado y \`blur\`, que desenfoca lo que se desplaza detrás de ella (\`0px\` no dibuja desenfoque). Tiene el ancho de \`page.contentMaxWidth\`, y al menos 960 píxeles CSS cuando la ventana los tiene, para que los controles queden en una sola línea |
| \`control\` | Los botones de la cabecera, del menú y de un contenido (copiar, descargar, pantalla completa). \`radius\` redondea todos los botones y campos del sitio |
| \`menu\` | El menú y sus entradas, con \`itemGap\` entre ellas. El menú se abre sobre la página, como en el estilo Classic; \`docked: true\` lo mantiene al lado de la página en pantallas de más de 1024 píxeles CSS, lo que desplaza lo que se lee hacia un lado, y \`openOnLoad\` muestra el menú fijo cuando la página carga |
| \`container\` | Donde se lee un contenido: superficie, borde, redondeo, sombra y espaciado |
| \`surface\` | Las tarjetas de descargas, enlaces y portadas, las imágenes y los reproductores |
| \`guide\` | El índice de títulos: la línea lateral, el texto y la entrada que se está leyendo. \`alignment\` coloca las entradas a la izquierda (\`left\`), en el centro (\`center\`) o a la derecha (\`right\`) cuando ni la ruta ni el sitio lo indican (\`routeGuideBrandAlignment\`), la línea queda del lado al que las entradas están alineadas (no se dibuja ninguna cuando están en el centro), y \`markerWidth\` dibuja una barra junto a la entrada que se está leyendo |
| \`breadcrumb\` | El camino desde la página de inicio hasta la página que se está leyendo |
| \`navigation\` | Los botones de documento anterior y siguiente, de un contenedor paginado y de volver arriba |
| \`heading\`, \`link\`, \`code\`, \`table\`, \`quote\`, \`alert\` | Cómo se dibuja un documento Markdown: títulos, enlaces, código, tablas, citas y las notas que empiezan con \`[!NOTE]\` |
| \`footer\` | La barra inferior |

Los valores se escriben como en una hoja de estilos:

- **Una medida** lleva unidad (\`12px\`, \`0.4rem\`, \`50%\`) o es \`0\`, y puede calcularse con \`calc()\`, \`min()\`, \`max()\` o \`clamp()\`. Un espaciado admite de una a cuatro medidas, y el espacio que deja a cada lado es como máximo el 8% de la ventana, para que un aspecto elegido en una pantalla ancha mantenga el texto legible en el teléfono.
- **Un color** es un código (\`#1f2328\`), un nombre, una función como \`rgb()\` o \`color-mix()\`, o un color del tema: ${PALETTE}. Un fondo también admite un degradado.
- **Una sombra** es \`none\` o una o más sombras.
- \`fontFamily\` enumera los nombres de las tipografías sin comillas; \`lineHeight\` es un número de 1 a 3 y un peso de fuente es un número de 100 a 900.
- \`itemAlignment\` y \`alignment\` son \`left\`, \`center\` o \`right\`; \`decoration\` y \`hoverDecoration\` son \`none\` o \`underline\`; \`tint\` es un porcentaje.

Un valor que no sea uno de estos (un texto con \`;\`, comillas o \`url()\`, una medida sin unidad) se ignora, y el ajuste conserva su valor inicial. Los colores de texto empiezan como los que el tema mantiene legibles sobre la superficie de lectura (${READABLE}); los enlaces empiezan subrayados, para que no se distingan del texto solo por el color.

Valor inicial de cada ajuste:

| Ajuste | Valor inicial |
| --- | --- |
${STARTING_VALUES}
`,
};
