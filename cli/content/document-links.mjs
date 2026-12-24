/** How a page of the documentation leads to another one, in every language of the navigation guide. */
export const DOCUMENT_LINKS_DOCS = {
  en: `## Links from one page to another

A link of a Markdown page can name another document by its file, read from the place of the one it is in, so the same link works in the repository and on the site:

\`\`\`markdown
See [Themes and layouts](themes.md), or go to [how a site is published](getting-started.md#read-and-publish).
\`\`\`

The site leads it to the page that shows that document, in the language being read, and opens it at the heading after \`#\`. A link to the file of a PDF, a video or an audio opens the page that shows it too. A file no page shows keeps the address it was written with.

A link to a page, a button of a container and a link of the cover open it in place: the site is not loaded again, the menu does not open over the text, the reading mode stays open, and the Back button of the browser returns to the page that was being read. In another tab, a link opens the same page, with the version and the look that were being read. The menu, Previous and Next, the breadcrumb and the quick navigation go on writing the address of the page in place of the one before.

`,
  pt: `## Links de uma página para outra

Um link de uma página Markdown pode indicar outro documento pelo arquivo, a partir do lugar daquele em que está, então o mesmo link funciona no repositório e no site:

\`\`\`markdown
Veja [Temas e layouts](themes.md), ou vá até [como se publica um site](getting-started.md#ler-e-publicar).
\`\`\`

O site o leva à página que mostra aquele documento, no idioma que está sendo lido, e a abre no título depois de \`#\`. Um link para o arquivo de um PDF, de um vídeo ou de um áudio também abre a página que o mostra. Um arquivo que nenhuma página mostra mantém o endereço com que foi escrito.

Um link para uma página, um botão de um container e um link da capa abrem a página no lugar: o site não é carregado de novo, o menu não abre sobre o texto, o modo leitura continua aberto, e o botão Voltar do navegador retorna à página que estava sendo lida. Em outra aba, um link abre a mesma página, com a versão e a aparência que estavam sendo lidas. O menu, Anterior e Próximo, a trilha de navegação e a navegação rápida continuam escrevendo o endereço da página no lugar do anterior.

`,
  es: `## Enlaces de una página a otra

Un enlace de una página Markdown puede indicar otro documento por su archivo, a partir del lugar de aquel en el que está, así que el mismo enlace funciona en el repositorio y en el sitio:

\`\`\`markdown
Consulta [Temas y diseños](themes.md), o ve a [cómo se publica un sitio](getting-started.md#leer-y-publicar).
\`\`\`

El sitio lo lleva a la página que muestra ese documento, en el idioma que se está leyendo, y la abre en el título después de \`#\`. Un enlace al archivo de un PDF, de un video o de un audio también abre la página que lo muestra. Un archivo que ninguna página muestra conserva la dirección con la que fue escrito.

Un enlace a una página, un botón de un contenedor y un enlace de la portada abren la página en su lugar: el sitio no se carga de nuevo, el menú no se abre sobre el texto, el modo de lectura sigue abierto, y el botón Atrás del navegador vuelve a la página que se estaba leyendo. En otra pestaña, un enlace abre la misma página, con la versión y el aspecto que se estaban leyendo. El menú, Anterior y Siguiente, la ruta de navegación y la navegación rápida siguen escribiendo la dirección de la página en lugar de la anterior.

`,
};
