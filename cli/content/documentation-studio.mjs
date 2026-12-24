/** The page that says how a documentation is edited in the browser. */
export const DOCUMENTATION_STUDIO_DOCS = {
  en: `# Documentation studio

A viewer that searches repositories, as the public one does, has a studio at \`/create-docs\`. It opens with the official documentation, drawn as the site draws it, and every change is drawn at once. What is written is kept in the browser between visits. **Export** gives the whole project, to be put in the root of a repository.

| In the bar at the end of the window | What it does |
| --- | --- |
| **Edit by click** | The way the studio opens: each thing is changed where it is drawn. Pressed again, the page is used as its reader uses it. |
| **Content** | Opens what the page shows in an editor with a form, the JSON of that part alone and a sheet for the file of each language. From then on, a press on the page opens that editor. |
| **Undo**, **Redo** | One step at a time, for every change. |
| **Add** | A container of any type, a page made of containers, a language or a version. |
| **Header**, **Footer**, **Navigation**, **Menu**, **Appearance**, **Settings** | Everything the site can be told: what it draws, with a switch and an icon for each control, the tree of the menu, the texts and the options. |
| **Themes** | Makes, brings in, edits and chooses the themes of the site, and names the folders of the project. |
| **Import**, **Export** | Brings in files, a folder or a ZIP; gives a ZIP, a RAR, a 7z or a folder. |
| **Reset**, **Clear all** | Goes back to how everything was on the first visit, or removes everything to start from nothing. Undo brings the documentation back. |

On a small screen the bar keeps the buttons used the most and lists the others at the center of the page. The **Search** view finds any page, menu, setting or file.

## Change things on the page

- **A text** is written over where it is read. Its bar changes the kind of text, bold, italic, code, links and the alignment, adds a paragraph, a picture, a table or a button after it, moves it and removes it. Enter starts another paragraph and Shift+Enter breaks the line. The rest of the file stays as it was written.
- **A program, a drawing or a piece of HTML** is written as its source, right there, and drawn again as it is written. A line across the page is pressed to be moved or removed.
- **A part of the page**, such as the title, the guide, the buttons of a container, Previous and Next or the footer, opens its options beside it: its place, its alignment, its icons, its texts and whether it is shown, for this page or for every page.
- **A container** gets buttons of its own and shows or hides each of its parts. The bar above it edits its content and its options, copies it, moves it, gives it another page and removes it.
- **A card** of links or downloads and **a row of the menu** have their own controls: the pencil edits and the bin removes.

## Make a theme

**New theme** starts from a copy of the theme on the page, alone or as a light and dark pair. The site shows it from that moment and draws each change to its colors, texts, components and motion. A press adds a movement to the background or an entrance to the containers, and **Frame by frame** writes one of your own. See Themes and layouts for every option.

## What the studio refuses

A change that would break the layout or take a text out of the margins is neither drawn nor saved, and its field says the limits it accepts. Everything else is free, and what a documentation already said when it was brought in stays as it is.

## Keys

| Keys | What they do |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| Ctrl+S | Save the part that is open |
| Ctrl+O / Ctrl+E | Import / export |
| / | Search |
| F2 / Shift+F2 | Write the next text of the page / the one before |
| Tab / Shift+Tab | In a table, the next cell / the one before; after the last one, a new row |
| Esc | Finish what is being written |
`,
  pt: `# Estúdio da documentação

Um visualizador que busca repositórios, como o público, tem um estúdio em \`/create-docs\`. Ele abre com a documentação oficial, desenhada como o site a desenha, e cada mudança é desenhada na hora. O que é escrito fica guardado no navegador entre as visitas. **Exportar** entrega o projeto inteiro, para ser colocado na raiz de um repositório.

| Na barra no fim da janela | O que faz |
| --- | --- |
| **Editar ao clicar** | O modo em que o estúdio abre: cada coisa é alterada onde está desenhada. Apertado de novo, a página é usada como o leitor a usa. |
| **Conteúdo** | Abre o que a página mostra em um editor com um formulário, o JSON só daquela parte e uma folha para o arquivo de cada idioma. A partir daí, um toque na página abre esse editor. |
| **Desfazer**, **Refazer** | Um passo por vez, para toda mudança. |
| **Adicionar** | Um container de qualquer tipo, uma página feita de containers, um idioma ou uma versão. |
| **Cabeçalho**, **Rodapé**, **Navegação**, **Menu**, **Aparência**, **Configurações** | Tudo o que se pode dizer ao site: o que ele desenha, com uma chave e um ícone para cada controle, a árvore do menu, os textos e as opções. |
| **Temas** | Cria, importa, edita e escolhe os temas do site, e dá nome às pastas do projeto. |
| **Importar**, **Exportar** | Recebe arquivos, uma pasta ou um ZIP; entrega um ZIP, um RAR, um 7z ou uma pasta. |
| **Resetar**, **Apagar tudo** | Volta a como tudo era na primeira visita, ou remove tudo para começar do zero. Desfazer traz a documentação de volta. |

Em uma tela pequena, a barra mantém os botões mais usados e lista os outros no centro da página. A visão **Pesquisar** encontra qualquer página, menu, configuração ou arquivo.

## Altere as coisas na página

- **Um texto** é escrito por cima, onde é lido. A barra dele muda o tipo de texto, negrito, itálico, código, links e o alinhamento, adiciona depois dele um parágrafo, uma imagem, uma tabela ou um botão, move e remove. Enter começa outro parágrafo e Shift+Enter quebra a linha. O resto do arquivo fica como foi escrito.
- **Um programa, um desenho ou um trecho de HTML** é escrito pelo código, ali mesmo, e desenhado de novo enquanto é escrito. Uma linha que cruza a página é apertada para ser movida ou removida.
- **Uma parte da página**, como o título, o guia, os botões de um container, Anterior e Próximo ou o rodapé, abre as opções ao lado: o lugar, o alinhamento, os ícones, os textos e se aparece, nesta página ou em todas.
- **Um container** recebe botões seus e mostra ou esconde cada parte. A barra acima dele edita o conteúdo e as opções, copia, move, dá outra página a ele e remove.
- **Um cartão** de links ou downloads e **uma linha do menu** têm os próprios controles: o lápis edita e a lixeira remove.

## Crie um tema

**Novo tema** começa de uma cópia do tema que está na página, sozinho ou como um par claro e escuro. O site o mostra a partir daquele momento e desenha cada mudança nas cores, nos textos, nos componentes e no movimento. Um toque adiciona um movimento ao fundo ou uma entrada aos containers, e **Quadro a quadro** escreve um seu. Veja Temas e layouts para todas as opções.

## O que o estúdio recusa

Uma mudança que quebraria o layout ou tiraria um texto das margens não é desenhada nem salva, e o campo diz os limites que aceita. Todo o resto é livre, e o que uma documentação já dizia quando foi importada fica como está.

## Teclas

| Teclas | O que fazem |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Desfazer / refazer |
| Ctrl+S | Salvar a parte que está aberta |
| Ctrl+O / Ctrl+E | Importar / exportar |
| / | Pesquisar |
| F2 / Shift+F2 | Escrever o próximo texto da página / o anterior |
| Tab / Shift+Tab | Em uma tabela, a próxima célula / a anterior; depois da última, uma nova linha |
| Esc | Terminar o que está sendo escrito |
`,
  es: `# Estudio de la documentación

Un visor que busca repositorios, como el público, tiene un estudio en \`/create-docs\`. Se abre con la documentación oficial, dibujada como la dibuja el sitio, y cada cambio se dibuja al momento. Lo que se escribe queda guardado en el navegador entre visitas. **Exportar** entrega el proyecto entero, para ponerlo en la raíz de un repositorio.

| En la barra al final de la ventana | Qué hace |
| --- | --- |
| **Editar al hacer clic** | El modo en el que se abre el estudio: cada cosa se cambia donde está dibujada. Pulsado de nuevo, la página se usa como la usa su lector. |
| **Contenido** | Abre lo que muestra la página en un editor con un formulario, el JSON solo de esa parte y una hoja para el archivo de cada idioma. A partir de ahí, pulsar la página abre ese editor. |
| **Deshacer**, **Rehacer** | Un paso a la vez, para todo cambio. |
| **Añadir** | Un contenedor de cualquier tipo, una página hecha de contenedores, un idioma o una versión. |
| **Encabezado**, **Pie de página**, **Navegación**, **Menú**, **Apariencia**, **Configuración** | Todo lo que se le puede decir al sitio: lo que dibuja, con un interruptor y un icono para cada control, el árbol del menú, los textos y las opciones. |
| **Temas** | Crea, importa, edita y elige los temas del sitio, y da nombre a las carpetas del proyecto. |
| **Importar**, **Exportar** | Recibe archivos, una carpeta o un ZIP; entrega un ZIP, un RAR, un 7z o una carpeta. |
| **Restablecer**, **Borrar todo** | Vuelve a como todo estaba en la primera visita, o quita todo para empezar desde cero. Deshacer trae la documentación de vuelta. |

En una pantalla pequeña, la barra conserva los botones más usados y lista los demás en el centro de la página. La vista **Buscar** encuentra cualquier página, menú, ajuste o archivo.

## Cambia las cosas en la página

- **Un texto** se escribe encima, donde se lee. Su barra cambia el tipo de texto, la negrita, la cursiva, el código, los enlaces y la alineación, añade después un párrafo, una imagen, una tabla o un botón, lo mueve y lo quita. Enter empieza otro párrafo y Shift+Enter corta la línea. El resto del archivo queda como fue escrito.
- **Un programa, un dibujo o un fragmento de HTML** se escribe por su código, allí mismo, y se dibuja de nuevo mientras se escribe. Una línea que cruza la página se pulsa para moverla o quitarla.
- **Una parte de la página**, como el título, la guía, los botones de un contenedor, Anterior y Siguiente o el pie de página, abre sus opciones al lado: su lugar, su alineación, sus iconos, sus textos y si se muestra, en esta página o en todas.
- **Un contenedor** recibe botones propios y muestra u oculta cada una de sus partes. La barra encima de él edita su contenido y sus opciones, lo copia, lo mueve, le da otra página y lo quita.
- **Una tarjeta** de enlaces o descargas y **una fila del menú** tienen sus propios controles: el lápiz edita y la papelera quita.

## Crea un tema

**Nuevo tema** empieza con una copia del tema que está en la página, solo o como un par claro y oscuro. El sitio lo muestra desde ese momento y dibuja cada cambio en sus colores, textos, componentes y movimiento. Una pulsación añade un movimiento al fondo o una entrada a los contenedores, y **Cuadro a cuadro** escribe uno propio. Consulta Temas y diseños para todas las opciones.

## Lo que el estudio rechaza

Un cambio que rompería el diseño o sacaría un texto de los márgenes no se dibuja ni se guarda, y su campo dice los límites que acepta. Todo lo demás es libre, y lo que una documentación ya decía cuando se importó queda como está.

## Teclas

| Teclas | Qué hacen |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Deshacer / rehacer |
| Ctrl+S | Guardar la parte que está abierta |
| Ctrl+O / Ctrl+E | Importar / exportar |
| / | Buscar |
| F2 / Shift+F2 | Escribir el siguiente texto de la página / el anterior |
| Tab / Shift+Tab | En una tabla, la celda siguiente / la anterior; después de la última, una fila nueva |
| Esc | Terminar lo que se está escribiendo |
`,
};
