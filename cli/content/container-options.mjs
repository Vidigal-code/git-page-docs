import { CONTAINER_ACTIONS_DOCS } from "./container-actions.mjs";
import { CONTAINER_BUTTONS_DOCS } from "./container-buttons.mjs";

/** The page that says what a container can be told, whatever it shows. */
export const CONTAINER_OPTIONS_DOCS = {
  en: `# Container options

Everything a page shows is in a container: a text, an HTML page, a video, an audio, a PDF, a diagram, a program, files to download, links or a cover. This page has what a container can be told whatever it shows; each type also has a guide of its own.

${CONTAINER_ACTIONS_DOCS.en}

${CONTAINER_BUTTONS_DOCS.en}

## What each container takes

These options go in the route of a container. An option every route shares is written once, in \`routeDefaults\` of the version configuration.

| Option of a route | Containers that take it | What it sets |
| --- | --- | --- |
| \`actions\`, \`buttons\` | Every one | What is done with the container, and the buttons of its author, as above |
| \`backToTop\` | Every one | A button at its end that returns to the top of a long page; see Back to top at the end of a container, in Configuration |
| \`title\`, \`description\` | Every one but the cover, which shows the title when its own file has none | The two texts of the container, one for each language. \`titleIsVisible\`, \`titlePosition\` and \`titleCss\` set whether the title is shown, its side and its style; the description has the same three. A \`font-size\` written there is at most 14% of the width of the window, so the words stay whole on a phone |
| \`layout\` | Every one but the cover and the source browser | Where the \`title\` and the \`description\` stand: \`placement\` is \`outside\` or \`inside\` the frame, and \`position\` is \`before\` or \`after\` the content. The ones of a Markdown page are always \`outside\` |
| \`marginTop\`, \`marginBottom\` | Every one | The room above and under the container, as a CSS size |
| \`fullscreenEnabled\` | Every one but the source browser | Whether it can take the whole screen; \`false\` for a cover, for links and for a PDF until the route says \`true\` |
| \`pagination\` | Every one but the source browser | Several files shown one at a time; see Paginated containers |
| \`container\` | Markdown and HTML | The height: \`"full"\` for all of it, or a number of pixels with a scroll of its own |
| \`browseAll\` | Markdown, HTML, video, audio and PDF | Buttons that go through every page of the same type without leaving this one |
| \`blockLink\` | HTML | \`true\`, the default, opens its links in another tab; \`false\`, in the same place |
| \`editable\` | Diagrams and programs | Whether the reader can edit what is shown |
| \`runner\` | Programs | How the program runs; see Code container |
| \`audio.tracks\` | Markdown, HTML and video | The background music of the page |
| \`markdownMarkers\`, \`routeGuideTags\` | Markdown | See Markdown markers and Configure the document guide |
`,
  pt: `# Opções dos containers

Tudo o que uma página mostra está em um container: um texto, uma página HTML, um vídeo, um áudio, um PDF, um diagrama, um programa, arquivos para baixar, links ou uma capa. Esta página tem o que se pode dizer a um container, mostre ele o que mostrar; cada tipo também tem o próprio guia.

${CONTAINER_ACTIONS_DOCS.pt}

${CONTAINER_BUTTONS_DOCS.pt}

## O que cada container aceita

Estas opções vão na rota de um container. Uma opção que todas as rotas compartilham é escrita uma vez, em \`routeDefaults\` na configuração da versão.

| Opção de uma rota | Containers que aceitam | O que define |
| --- | --- | --- |
| \`actions\`, \`buttons\` | Todos | O que se faz com o container e os botões do autor, como acima |
| \`backToTop\` | Todos | Um botão no fim que volta ao topo de uma página longa; veja Voltar ao topo no fim de um container, em Configuração |
| \`title\`, \`description\` | Todos, menos a capa, que mostra o título quando o arquivo dela não tem um | Os dois textos do container, um para cada idioma. \`titleIsVisible\`, \`titlePosition\` e \`titleCss\` definem se o título aparece, o lado e o estilo; a descrição tem as mesmas três. Um \`font-size\` escrito ali é no máximo 14% da largura da janela, para que as palavras fiquem inteiras no celular |
| \`layout\` | Todos, menos a capa e o navegador de código-fonte | Onde ficam \`title\` e \`description\`: \`placement\` é \`outside\` (fora) ou \`inside\` (dentro) da moldura, e \`position\` é \`before\` (antes) ou \`after\` (depois) do conteúdo. Os de uma página Markdown ficam sempre \`outside\` |
| \`marginTop\`, \`marginBottom\` | Todos | O espaço acima e abaixo do container, como um tamanho CSS |
| \`fullscreenEnabled\` | Todos, menos o navegador de código-fonte | Se pode ocupar a tela inteira; \`false\` em uma capa, em links e em um PDF até a rota dizer \`true\` |
| \`pagination\` | Todos, menos o navegador de código-fonte | Vários arquivos mostrados um por vez; veja Containers paginados |
| \`container\` | Markdown e HTML | A altura: \`"full"\` para tudo, ou um número de pixels com rolagem própria |
| \`browseAll\` | Markdown, HTML, vídeo, áudio e PDF | Botões que percorrem todas as páginas do mesmo tipo sem sair desta |
| \`blockLink\` | HTML | \`true\`, o padrão, abre os links em outra aba; \`false\`, no mesmo lugar |
| \`editable\` | Diagramas e programas | Se o leitor pode editar o que é mostrado |
| \`runner\` | Programas | Como o programa roda; veja Contêiner de código |
| \`audio.tracks\` | Markdown, HTML e vídeo | A música de fundo da página |
| \`markdownMarkers\`, \`routeGuideTags\` | Markdown | Veja Marcadores de Markdown e Configure o guia do documento |
`,
  es: `# Opciones de los contenedores

Todo lo que muestra una página está en un contenedor: un texto, una página HTML, un vídeo, un audio, un PDF, un diagrama, un programa, archivos para descargar, enlaces o una portada. Esta página tiene lo que se le puede decir a un contenedor, muestre lo que muestre; cada tipo también tiene su propia guía.

${CONTAINER_ACTIONS_DOCS.es}

${CONTAINER_BUTTONS_DOCS.es}

## Qué acepta cada contenedor

Estas opciones van en la ruta de un contenedor. Una opción que comparten todas las rutas se escribe una vez, en \`routeDefaults\` de la configuración de la versión.

| Opción de una ruta | Contenedores que la aceptan | Qué define |
| --- | --- | --- |
| \`actions\`, \`buttons\` | Todos | Lo que se hace con el contenedor y los botones de su autor, como arriba |
| \`backToTop\` | Todos | Un botón al final que vuelve al inicio de una página larga; consulta Volver arriba al final de un contenedor, en Configuración |
| \`title\`, \`description\` | Todos, salvo la portada, que muestra el título cuando su archivo no tiene uno | Los dos textos del contenedor, uno para cada idioma. \`titleIsVisible\`, \`titlePosition\` y \`titleCss\` definen si el título se muestra, su lado y su estilo; la descripción tiene las mismas tres. Un \`font-size\` escrito ahí es como máximo el 14% del ancho de la ventana, para que las palabras queden enteras en el teléfono |
| \`layout\` | Todos, menos la portada y el navegador de código fuente | Dónde están \`title\` y \`description\`: \`placement\` es \`outside\` (fuera) o \`inside\` (dentro) del marco, y \`position\` es \`before\` (antes) o \`after\` (después) del contenido. Los de una página Markdown están siempre \`outside\` |
| \`marginTop\`, \`marginBottom\` | Todos | El espacio encima y debajo del contenedor, como un tamaño CSS |
| \`fullscreenEnabled\` | Todos, menos el navegador de código fuente | Si puede ocupar toda la pantalla; \`false\` en una portada, en enlaces y en un PDF hasta que la ruta dice \`true\` |
| \`pagination\` | Todos, menos el navegador de código fuente | Varios archivos mostrados de uno en uno; consulta Contenedores paginados |
| \`container\` | Markdown y HTML | La altura: \`"full"\` para todo, o un número de píxeles con su propio desplazamiento |
| \`browseAll\` | Markdown, HTML, vídeo, audio y PDF | Botones que recorren todas las páginas del mismo tipo sin salir de esta |
| \`blockLink\` | HTML | \`true\`, el predeterminado, abre sus enlaces en otra pestaña; \`false\`, en el mismo lugar |
| \`editable\` | Diagramas y programas | Si el lector puede editar lo que se muestra |
| \`runner\` | Programas | Cómo se ejecuta el programa; consulta Contenedor de código |
| \`audio.tracks\` | Markdown, HTML y vídeo | La música de fondo de la página |
| \`markdownMarkers\`, \`routeGuideTags\` | Markdown | Consulta Marcadores de Markdown y Configura la guía del documento |
`,
};
