/**
 * Guide page of the code container, in every language of the generated
 * documentation: routes, the configuration file, running and debugging.
 */

import { containerConfigPartsSection } from "./container-config-parts.mjs";

const FENCE = "```";

const ROUTE_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7 },',
  '  "routesCode": [',
  "    {",
  '      "id": 82,',
  '      "path": { "en": "docs/en/code-sum-python.json", "pt": "docs/pt/code-sum-python.json" },',
  '      "title": { "en": "Sum from 1 to n in Python", "pt": "Soma de 1 a n em Python" },',
  '      "titleIsVisible": true,',
  '      "editable": true,',
  '      "runner": { "url": "https://run.example.com/api/v2/execute", "timeoutMs": 10000 }',
  "    }",
  "  ],",
  '  "menusHeaderCode": [',
  '    { "id": 82, "en": { "title": "Sum in Python", "pathClick": "page:82" }, "pt": { "title": "Soma em Python", "pathClick": "page:82" } }',
  "  ]",
  "}",
  FENCE,
].join("\n");

const CONFIG_EXAMPLE = [
  `${FENCE}json`,
  "{",
  '  "title": "Sum from 1 to n in Python",',
  '  "description": "Reads a number and adds every number from 1 up to it.",',
  '  "file": "code-sum.py",',
  String.raw`  "input": "3\n",`,
  String.raw`  "output": "6\n",`,
  '  "debug": {',
  '    "breakpoints": [5],',
  '    "stepDurationMs": 1200,',
  '    "steps": [',
  '      { "line": 1, "variables": {}, "note": "The program reads the number n from its input." },',
  '      { "line": 2, "variables": { "n": 3 }, "note": "The total starts at zero." },',
  '      { "line": 3, "variables": { "n": 3, "total": 0, "i": 1 }, "stack": ["main"] },',
  String.raw`      { "line": 5, "variables": { "n": 3, "total": 6 }, "output": "6\n", "note": "The total is printed." }`,
  "    ]",
  "  }",
  "}",
  FENCE,
].join("\n");

const XML_EXAMPLE = [
  `${FENCE}xml`,
  '<?xml version="1.0" encoding="UTF-8"?>',
  "<code>",
  "  <title>Sum from 1 to n in Java</title>",
  "  <file>code-sum.java</file>",
  "  <input>3&#10;</input>",
  "  <output>6&#10;</output>",
  '  <debug stepDurationMs="1200">',
  '    <breakpoint line="11"/>',
  '    <step line="5">',
  "      <note>The program reads the number n from its input.</note>",
  "    </step>",
  '    <step line="11">',
  '      <variable name="n">3</variable>',
  '      <variable name="total">6</variable>',
  "      <frame>main</frame>",
  "      <output>6&#10;</output>",
  "    </step>",
  "  </debug>",
  "</code>",
  FENCE,
].join("\n");

const SCRIPT_EXAMPLE = [
  `${FENCE}ts`,
  "const config = {",
  '  title: "Sum from 1 to n in TypeScript",',
  '  file: "code-sum.ts",',
  String.raw`  input: "3\n",`,
  String.raw`  output: "6\n",`,
  "  debug: { breakpoints: [9], steps: [{ line: 4, variables: {}, note: \"The program reads the number n from its input.\" }] },",
  "};",
  "",
  "export default config;",
  FENCE,
].join("\n");

const SERVICE_EXAMPLE = [
  `${FENCE}json`,
  String.raw`{ "language": "python", "version": "*", "files": [{ "name": "code-sum.py", "content": "print(6)" }], "stdin": "3\n" }`,
  FENCE,
  "",
  `${FENCE}json`,
  String.raw`{ "run": { "stdout": "6\n", "stderr": "", "code": 0 }, "compile": { "stdout": "", "stderr": "", "code": 0 } }`,
  FENCE,
].join("\n");

export const CODE_DOCS = {
  en: `# Code container

Code is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF and Mermaid. A code route opens a small development environment in the page: the program with its colors and line numbers, its input, its output, a Run button and a debugger that follows the program line by line. It is made for teaching and for documenting: the reader sees what a program does, changes it and tries again.

Nine languages are known: Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go and C. The container follows the active layout and its light or dark mode, and it fits the width it is given: on a wide page the program sits beside its panels; on a narrow one, and on a phone, everything stacks in one column and the buttons grow to the size of a finger.

## Routes

A route lists one file per language of the site under \`routesCode\`, and \`menusHeaderCode\` puts it in the menu. \`code\` takes its place in \`hierarchyPage\` and \`hierarchyMenu\`, and \`?only=code\` opens the container on its own.

${ROUTE_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`path\` | A source file (\`.java\`, \`.rs\`, \`.py\`, \`.cs\`, \`.cpp\`, \`.ts\`, \`.js\`, \`.go\`, \`.c\`) or a configuration (\`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\`, \`.ini\`) |
| \`editable\` | \`true\` lets the reader change the program in the page; nothing is saved to the site |
| \`runner.url\` | Address of the service that runs the programs (HTTPS, or HTTP on \`localhost\`) |
| \`runner.timeoutMs\` | Longest time one run may take, from 1000 to 60000 (default 10000) |

The title, description, container style, authorization, pagination and fullscreen keys of the other routes work here too.

## The configuration file

A configuration file names the program and adds what a source file alone cannot say: the input, the expected output and the steps of the debugger.

${CONFIG_EXAMPLE}

| Key | What it does |
| --- | --- |
| \`file\` | Source file in the folder of the configuration; its extension tells the language |
| \`source\` and \`language\` | The program written inside the file, instead of \`file\` |
| \`input\` | What the program reads from standard input |
| \`output\` | What the program is expected to print; after a run the container tells whether the output matches |
| \`debug.steps\` | One entry per stop of the program: \`line\`, \`variables\`, \`stack\`, \`output\` (what that step prints) and \`note\` |
| \`debug.breakpoints\` | Lines the debugger stops at from the start |
| \`debug.stepDurationMs\` | Time one step stays on screen while the steps play, from 100 to 60000 |

Every problem of a file is shown to the reader above the container, and what is valid is kept.

## Configuration formats

The same keys, in camelCase, can be written in six formats. The examples of this documentation use the first four.

| File | Format |
| --- | --- |
| \`name.json\` | JSON |
| \`name.xml\` | XML: the text keys are elements or attributes of the root; \`<debug>\` holds \`<breakpoint line="5"/>\` and \`<step line="5">\` elements, each step with \`<variable name="n">\`, \`<frame>\`, \`<output>\` and \`<note>\` |
| \`name.config.js\` | JavaScript module with \`export default\` |
| \`name.config.ts\` | TypeScript module with \`export default\` |
| \`name.txt\` | Lines of \`key = value\` |
| \`name.ini\` | The same lines, under \`[section]\` lines |

The \`.config\` part of the name tells a configuration apart from a program written in JavaScript or TypeScript. A script configuration is read as data and never executed: only the object it exports is used.

${XML_EXAMPLE}

${SCRIPT_EXAMPLE}

${containerConfigPartsSection("code", "en")}

## Running a program

JavaScript runs in the browser of the reader, in a worker apart from the page that is ended after the time allowed. The program gets \`input\` (all the text), \`readLine()\` (one line at a time) and a \`console\` that prints to the Output panel.

The other languages need a compiler, so they run on a service you choose with \`runner.url\`. The container sends the program and its input and shows what comes back:

${SERVICE_EXAMPLE}

This is the request and the answer of the Piston execution engine, which you can host yourself. Without a service, those languages still show the program, its expected output and its steps. The play button beside Edit then takes the steps straight to the last one, so the reader sees how the program ends: its final output and variables. A program without steps, or one the reader changed, has that button turned off, and a changed one tells that it needs a service to run.

With \`editable\`, the edit button opens the program, its input and its expected output for writing, in every language. After a run, or at the last step, what was printed is compared with the expected output and a difference is told as an error. Restore brings the three back as the author wrote them.

## Debugging

A program with \`debug.steps\` gets a debugger bar: restart, step back, play or pause, step, continue to the next breakpoint, stop, and the speed. The line being run is marked, and the panels show the variables (a value that has just changed is highlighted), the call stack, what was printed so far and the note of the step. A click on a line number sets or clears a breakpoint.

The steps describe the program as the author wrote it. When the reader changes the code, the debugger waits until the original is restored.
## Code studio

The public viewer has a page to write an example from nothing: \`/code-studio\`, beside \`/introduction-guide\`. Choose one of the nine languages, write the program, its input and its expected output, and add the steps of the debugger: the line, the variables (one \`name = value\` per line), the call stack, what was printed there and a note. The container beside the form shows the result while you write, with the play button, the debugger and, for JavaScript, a real run in the browser.

Two buttons download the result: the configuration (\`code-<language>.json\`, the program included) and the program alone. The page also shows the route and the menu entry to add to the configuration of a version. Save the configuration in \`gitpagedocs/docs/versions/<version>/<lang>/code/\` and the program becomes a page of your documentation.
`,
  pt: `# Contêiner de código

Código é um tipo de conteúdo próprio, ao lado de Markdown, HTML, código-fonte, vídeo, áudio, PDF e Mermaid. Uma rota de código abre um pequeno ambiente de desenvolvimento na página: o programa com cores e números de linha, a entrada, a saída, um botão Executar e um depurador que acompanha o programa linha por linha. Foi feito para ensinar e para documentar: o leitor vê o que o programa faz, altera e tenta de novo.

Nove linguagens são conhecidas: Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go e C. O contêiner segue o layout ativo e seu modo claro ou escuro, e se ajusta à largura que recebe: em uma página larga o programa fica ao lado dos painéis; em uma estreita, e no celular, tudo se empilha em uma coluna e os botões crescem para o tamanho de um dedo.

## Rotas

Uma rota lista um arquivo por idioma do site em \`routesCode\`, e \`menusHeaderCode\` a coloca no menu. \`code\` tem seu lugar em \`hierarchyPage\` e \`hierarchyMenu\`, e \`?only=code\` abre o contêiner sozinho.

${ROUTE_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`path\` | Um arquivo-fonte (\`.java\`, \`.rs\`, \`.py\`, \`.cs\`, \`.cpp\`, \`.ts\`, \`.js\`, \`.go\`, \`.c\`) ou uma configuração (\`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\`, \`.ini\`) |
| \`editable\` | \`true\` permite ao leitor alterar o programa na página; nada é salvo no site |
| \`runner.url\` | Endereço do serviço que executa os programas (HTTPS, ou HTTP em \`localhost\`) |
| \`runner.timeoutMs\` | Maior tempo de uma execução, de 1000 a 60000 (padrão 10000) |

As chaves de título, descrição, estilo do contêiner, autorização, paginação e tela cheia das outras rotas também valem aqui.

## O arquivo de configuração

Um arquivo de configuração indica o programa e acrescenta o que o arquivo-fonte sozinho não diz: a entrada, a saída esperada e os passos do depurador.

${CONFIG_EXAMPLE}

| Chave | O que faz |
| --- | --- |
| \`file\` | Arquivo-fonte na pasta da configuração; a extensão indica a linguagem |
| \`source\` e \`language\` | O programa escrito dentro do arquivo, em vez de \`file\` |
| \`input\` | O que o programa lê da entrada padrão |
| \`output\` | O que o programa deve imprimir; depois de executar, o contêiner diz se a saída confere |
| \`debug.steps\` | Uma entrada por parada do programa: \`line\`, \`variables\`, \`stack\`, \`output\` (o que aquele passo imprime) e \`note\` |
| \`debug.breakpoints\` | Linhas em que o depurador para desde o início |
| \`debug.stepDurationMs\` | Tempo de cada passo na tela durante a reprodução, de 100 a 60000 |

Todo problema de um arquivo é mostrado ao leitor acima do contêiner, e o que é válido é mantido.

## Formatos de configuração

As mesmas chaves, em camelCase, podem ser escritas em seis formatos. Os exemplos desta documentação usam os quatro primeiros.

| Arquivo | Formato |
| --- | --- |
| \`nome.json\` | JSON |
| \`nome.xml\` | XML: as chaves de texto são elementos ou atributos da raiz; \`<debug>\` contém elementos \`<breakpoint line="5"/>\` e \`<step line="5">\`, cada passo com \`<variable name="n">\`, \`<frame>\`, \`<output>\` e \`<note>\` |
| \`nome.config.js\` | Módulo JavaScript com \`export default\` |
| \`nome.config.ts\` | Módulo TypeScript com \`export default\` |
| \`nome.txt\` | Linhas de \`chave = valor\` |
| \`nome.ini\` | As mesmas linhas, sob linhas \`[seção]\` |

A parte \`.config\` do nome distingue uma configuração de um programa escrito em JavaScript ou TypeScript. Uma configuração em script é lida como dados e nunca executada: só o objeto exportado é usado.

${XML_EXAMPLE}

${SCRIPT_EXAMPLE}

${containerConfigPartsSection("code", "pt")}

## Executar um programa

JavaScript roda no navegador do leitor, em um worker separado da página que é encerrado depois do tempo permitido. O programa recebe \`input\` (todo o texto), \`readLine()\` (uma linha por vez) e um \`console\` que imprime no painel Saída.

As outras linguagens precisam de compilador, então rodam em um serviço que você escolhe com \`runner.url\`. O contêiner envia o programa e a entrada e mostra o que volta:

${SERVICE_EXAMPLE}

Esse é o pedido e a resposta do motor de execução Piston, que você pode hospedar. Sem um serviço, essas linguagens ainda mostram o programa, a saída esperada e os passos. O botão de play ao lado de Editar leva então os passos direto ao último, para o leitor ver como o programa termina: a saída e as variáveis finais. Um programa sem passos, ou alterado pelo leitor, fica com esse botão desligado, e o alterado avisa que precisa de um serviço para executar.

Com \`editable\`, o botão de editar abre o programa, a entrada e a saída esperada para escrita, em qualquer linguagem. Depois de uma execução, ou no último passo, o que foi impresso é comparado com a saída esperada e uma diferença é mostrada como erro. Restaurar traz os três de volta como o autor escreveu.

## Depurar

Um programa com \`debug.steps\` ganha a barra do depurador: recomeçar, voltar um passo, reproduzir ou pausar, avançar, continuar até o próximo ponto de parada, encerrar e a velocidade. A linha em execução fica marcada, e os painéis mostram as variáveis (o valor que acabou de mudar é destacado), a pilha de chamadas, o que foi impresso até ali e a nota do passo. Um clique no número de uma linha marca ou remove um ponto de parada.

Os passos descrevem o programa como o autor escreveu. Quando o leitor altera o código, o depurador espera até o original ser restaurado.
## Estúdio de código

O visualizador público tem uma página para escrever um exemplo do zero: \`/code-studio\`, ao lado de \`/introduction-guide\`. Escolha uma das nove linguagens, escreva o programa, a entrada e a saída esperada, e adicione os passos do depurador: a linha, as variáveis (um \`nome = valor\` por linha), a pilha de chamadas, o que foi impresso ali e uma nota. O contêiner ao lado do formulário mostra o resultado enquanto você escreve, com o botão de play, o depurador e, para JavaScript, uma execução real no navegador.

Dois botões baixam o resultado: a configuração (\`code-<linguagem>.json\`, com o programa dentro) e o programa sozinho. A página também mostra a rota e a entrada de menu para adicionar à configuração de uma versão. Salve a configuração em \`gitpagedocs/docs/versions/<versão>/<idioma>/code/\` e o programa vira uma página da sua documentação.
`,
  es: `# Contenedor de código

El código es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF y Mermaid. Una ruta de código abre un pequeño entorno de desarrollo en la página: el programa con colores y números de línea, la entrada, la salida, un botón Ejecutar y un depurador que sigue el programa línea por línea. Está hecho para enseñar y para documentar: el lector ve lo que hace el programa, lo cambia y lo intenta de nuevo.

Se conocen nueve lenguajes: Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go y C. El contenedor sigue el layout activo y su modo claro u oscuro, y se ajusta al ancho que recibe: en una página ancha el programa queda junto a sus paneles; en una estrecha, y en el teléfono, todo se apila en una columna y los botones crecen al tamaño de un dedo.

## Rutas

Una ruta lista un archivo por idioma del sitio en \`routesCode\`, y \`menusHeaderCode\` la pone en el menú. \`code\` tiene su lugar en \`hierarchyPage\` y \`hierarchyMenu\`, y \`?only=code\` abre el contenedor solo.

${ROUTE_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`path\` | Un archivo fuente (\`.java\`, \`.rs\`, \`.py\`, \`.cs\`, \`.cpp\`, \`.ts\`, \`.js\`, \`.go\`, \`.c\`) o una configuración (\`.json\`, \`.xml\`, \`.config.js\`, \`.config.ts\`, \`.txt\`, \`.ini\`) |
| \`editable\` | \`true\` permite al lector cambiar el programa en la página; nada se guarda en el sitio |
| \`runner.url\` | Dirección del servicio que ejecuta los programas (HTTPS, o HTTP en \`localhost\`) |
| \`runner.timeoutMs\` | Mayor tiempo de una ejecución, de 1000 a 60000 (por defecto 10000) |

Las claves de título, descripción, estilo del contenedor, autorización, paginación y pantalla completa de las otras rutas también valen aquí.

## El archivo de configuración

Un archivo de configuración indica el programa y añade lo que el archivo fuente solo no dice: la entrada, la salida esperada y los pasos del depurador.

${CONFIG_EXAMPLE}

| Clave | Qué hace |
| --- | --- |
| \`file\` | Archivo fuente en la carpeta de la configuración; su extensión indica el lenguaje |
| \`source\` y \`language\` | El programa escrito dentro del archivo, en lugar de \`file\` |
| \`input\` | Lo que el programa lee de la entrada estándar |
| \`output\` | Lo que el programa debe imprimir; tras ejecutar, el contenedor dice si la salida coincide |
| \`debug.steps\` | Una entrada por parada del programa: \`line\`, \`variables\`, \`stack\`, \`output\` (lo que imprime ese paso) y \`note\` |
| \`debug.breakpoints\` | Líneas en las que el depurador se detiene desde el inicio |
| \`debug.stepDurationMs\` | Tiempo de cada paso en pantalla durante la reproducción, de 100 a 60000 |

Cada problema de un archivo se muestra al lector sobre el contenedor, y lo que es válido se conserva.

## Formatos de configuración

Las mismas claves, en camelCase, se pueden escribir en seis formatos. Los ejemplos de esta documentación usan los cuatro primeros.

| Archivo | Formato |
| --- | --- |
| \`nombre.json\` | JSON |
| \`nombre.xml\` | XML: las claves de texto son elementos o atributos de la raíz; \`<debug>\` contiene elementos \`<breakpoint line="5"/>\` y \`<step line="5">\`, cada paso con \`<variable name="n">\`, \`<frame>\`, \`<output>\` y \`<note>\` |
| \`nombre.config.js\` | Módulo JavaScript con \`export default\` |
| \`nombre.config.ts\` | Módulo TypeScript con \`export default\` |
| \`nombre.txt\` | Líneas de \`clave = valor\` |
| \`nombre.ini\` | Las mismas líneas, bajo líneas \`[sección]\` |

La parte \`.config\` del nombre distingue una configuración de un programa escrito en JavaScript o TypeScript. Una configuración en script se lee como datos y nunca se ejecuta: solo se usa el objeto exportado.

${XML_EXAMPLE}

${SCRIPT_EXAMPLE}

${containerConfigPartsSection("code", "es")}

## Ejecutar un programa

JavaScript corre en el navegador del lector, en un worker aparte de la página que se termina tras el tiempo permitido. El programa recibe \`input\` (todo el texto), \`readLine()\` (una línea a la vez) y un \`console\` que imprime en el panel Salida.

Los otros lenguajes necesitan compilador, así que corren en un servicio que eliges con \`runner.url\`. El contenedor envía el programa y la entrada y muestra lo que vuelve:

${SERVICE_EXAMPLE}

Ese es el pedido y la respuesta del motor de ejecución Piston, que puedes alojar tú. Sin un servicio, esos lenguajes igual muestran el programa, la salida esperada y los pasos. El botón de reproducir junto a Editar lleva entonces los pasos directamente al último, para que el lector vea cómo termina el programa: la salida y las variables finales. Un programa sin pasos, o cambiado por el lector, tiene ese botón apagado, y el cambiado avisa que necesita un servicio para ejecutarse.

Con \`editable\`, el botón de editar abre el programa, su entrada y su salida esperada para escribir, en cualquier lenguaje. Tras una ejecución, o en el último paso, lo impreso se compara con la salida esperada y una diferencia se muestra como error. Restaurar devuelve los tres como los escribió el autor.

## Depurar

Un programa con \`debug.steps\` recibe la barra del depurador: reiniciar, retroceder un paso, reproducir o pausar, avanzar, continuar hasta el siguiente punto de interrupción, terminar y la velocidad. La línea en ejecución queda marcada, y los paneles muestran las variables (el valor que acaba de cambiar se destaca), la pila de llamadas, lo impreso hasta ahí y la nota del paso. Un clic en el número de una línea marca o quita un punto de interrupción.

Los pasos describen el programa tal como lo escribió el autor. Cuando el lector cambia el código, el depurador espera hasta que se restaure el original.
## Estudio de código

El visor público tiene una página para escribir un ejemplo desde cero: \`/code-studio\`, junto a \`/introduction-guide\`. Elige uno de los nueve lenguajes, escribe el programa, su entrada y su salida esperada, y añade los pasos del depurador: la línea, las variables (un \`nombre = valor\` por línea), la pila de llamadas, lo que se imprimió allí y una nota. El contenedor junto al formulario muestra el resultado mientras escribes, con el botón de reproducción, el depurador y, para JavaScript, una ejecución real en el navegador.

Dos botones descargan el resultado: la configuración (\`code-<lenguaje>.json\`, con el programa dentro) y el programa solo. La página también muestra la ruta y la entrada de menú para añadir a la configuración de una versión. Guarda la configuración en \`gitpagedocs/docs/versions/<versión>/<idioma>/code/\` y el programa se convierte en una página de tu documentación.
`,
};
