# Contenedor de código

El código es un tipo de contenido propio, junto a Markdown, HTML, código fuente, video, audio, PDF y Mermaid. Una ruta de código abre un pequeño entorno de desarrollo en la página: el programa con colores y números de línea, la entrada, la salida, un botón Ejecutar y un depurador que sigue el programa línea por línea. Está hecho para enseñar y para documentar: el lector ve lo que hace el programa, lo cambia y lo intenta de nuevo.

Se conocen nueve lenguajes: Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go y C. El contenedor sigue el layout activo y su modo claro u oscuro, y se ajusta al ancho que recibe: en una página ancha el programa queda junto a sus paneles; en una estrecha, y en el teléfono, todo se apila en una columna y los botones crecen al tamaño de un dedo.

## Rutas

Una ruta lista un archivo por idioma del sitio en `routesCode`, y `menusHeaderCode` la pone en el menú. `code` tiene su lugar en `hierarchyPage` y `hierarchyMenu`, y `?only=code` abre el contenedor solo.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7 },
  "routesCode": [
    {
      "id": 82,
      "path": { "en": "docs/en/code-sum-python.json", "pt": "docs/pt/code-sum-python.json" },
      "title": { "en": "Sum from 1 to n in Python", "pt": "Soma de 1 a n em Python" },
      "titleIsVisible": true,
      "editable": true,
      "runner": { "url": "https://run.example.com/api/v2/execute", "timeoutMs": 10000 }
    }
  ],
  "menusHeaderCode": [
    { "id": 82, "en": { "title": "Sum in Python", "pathClick": "page:82" }, "pt": { "title": "Soma em Python", "pathClick": "page:82" } }
  ]
}
```

| Clave | Qué hace |
| --- | --- |
| `path` | Un archivo fuente (`.java`, `.rs`, `.py`, `.cs`, `.cpp`, `.ts`, `.js`, `.go`, `.c`) o una configuración (`.json`, `.xml`, `.config.js`, `.config.ts`, `.txt`, `.ini`) |
| `editable` | `true` permite al lector cambiar el programa en la página; nada se guarda en el sitio |
| `runner.url` | Dirección del servicio que ejecuta los programas (HTTPS, o HTTP en `localhost`) |
| `runner.timeoutMs` | Mayor tiempo de una ejecución, de 1000 a 60000 (por defecto 10000) |

Las claves de título, descripción, estilo del contenedor, autorización, paginación y pantalla completa de las otras rutas también valen aquí.

## El archivo de configuración

Un archivo de configuración indica el programa y añade lo que el archivo fuente solo no dice: la entrada, la salida esperada y los pasos del depurador.

```json
{
  "title": "Sum from 1 to n in Python",
  "description": "Reads a number and adds every number from 1 up to it.",
  "file": "code-sum.py",
  "input": "3\n",
  "output": "6\n",
  "debug": {
    "breakpoints": [5],
    "stepDurationMs": 1200,
    "steps": [
      { "line": 1, "variables": {}, "note": "The program reads the number n from its input." },
      { "line": 2, "variables": { "n": 3 }, "note": "The total starts at zero." },
      { "line": 3, "variables": { "n": 3, "total": 0, "i": 1 }, "stack": ["main"] },
      { "line": 5, "variables": { "n": 3, "total": 6 }, "output": "6\n", "note": "The total is printed." }
    ]
  }
}
```

| Clave | Qué hace |
| --- | --- |
| `file` | Archivo fuente en la carpeta de la configuración; su extensión indica el lenguaje |
| `source` y `language` | El programa escrito dentro del archivo, en lugar de `file` |
| `input` | Lo que el programa lee de la entrada estándar |
| `output` | Lo que el programa debe imprimir; tras ejecutar, el contenedor dice si la salida coincide |
| `debug.steps` | Una entrada por parada del programa: `line`, `variables`, `stack`, `output` (lo que imprime ese paso) y `note` |
| `debug.breakpoints` | Líneas en las que el depurador se detiene desde el inicio |
| `debug.stepDurationMs` | Tiempo de cada paso en pantalla durante la reproducción, de 100 a 60000 |

Cada problema de un archivo se muestra al lector sobre el contenedor, y lo que es válido se conserva.

## Formatos de configuración

Las mismas claves, en camelCase, se pueden escribir en seis formatos. Los ejemplos de esta documentación usan los cuatro primeros.

| Archivo | Formato |
| --- | --- |
| `nombre.json` | JSON |
| `nombre.xml` | XML: las claves de texto son elementos o atributos de la raíz; `<debug>` contiene elementos `<breakpoint line="5"/>` y `<step line="5">`, cada paso con `<variable name="n">`, `<frame>`, `<output>` y `<note>` |
| `nombre.config.js` | Módulo JavaScript con `export default` |
| `nombre.config.ts` | Módulo TypeScript con `export default` |
| `nombre.txt` | Líneas de `clave = valor` |
| `nombre.ini` | Las mismas líneas, bajo líneas `[sección]` |

La parte `.config` del nombre distingue una configuración de un programa escrito en JavaScript o TypeScript. Una configuración en script se lee como datos y nunca se ejecuta: solo se usa el objeto exportado.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<code>
  <title>Sum from 1 to n in Java</title>
  <file>code-sum.java</file>
  <input>3&#10;</input>
  <output>6&#10;</output>
  <debug stepDurationMs="1200">
    <breakpoint line="11"/>
    <step line="5">
      <note>The program reads the number n from its input.</note>
    </step>
    <step line="11">
      <variable name="n">3</variable>
      <variable name="total">6</variable>
      <frame>main</frame>
      <output>6&#10;</output>
    </step>
  </debug>
</code>
```

```ts
const config = {
  title: "Sum from 1 to n in TypeScript",
  file: "code-sum.ts",
  input: "3\n",
  output: "6\n",
  debug: { breakpoints: [9], steps: [{ line: 4, variables: {}, note: "The program reads the number n from its input." }] },
};

export default config;
```

## Archivos de texto y varios archivos

Un archivo `.txt` tiene un `clave = valor` en cada línea. Un punto en el nombre pone una clave dentro de otra, `#` y `;` empiezan un comentario, y una lista o un objeto es un valor JSON escrito en una línea:

`code.txt`

```txt
# The program, what it reads and the steps of the debugger.
title = Sum
file = sum.py
input = "3\n"
output = "6\n"
debug.stepDurationMs = 800
debug.breakpoints = [3]
debug.steps = [{"line":1,"note":"Reads n."},{"line":3,"variables":{"n":3},"output":"6\n"}]
```

Un archivo `.ini` es igual, con secciones: las claves después de una línea `[nombre]` quedan dentro de `nombre`.

`code.ini`

```ini
title = Sum
file = sum.py
input = "3\n"
output = "6\n"

[debug]
stepDurationMs = 800
breakpoints = [3]
steps = [{"line":1,"note":"Reads n."},{"line":3,"variables":{"n":3},"output":"6\n"}]
```

Cualquiera de estos archivos puede indicar otros en `extends`, para mantener en un solo lugar lo que varias configuraciones repiten. Los archivos se unen en el orden en que se indican, las listas una después de la otra, y las claves de la propia configuración se aplican al final. Una ruta escrita dentro de un archivo unido empieza en la carpeta de la configuración que la ruta indica. Los archivos de abajo dan el mismo resultado que los de arriba:

`code.json`

```json
{
  "extends": "debug/steps.ini",
  "title": "Sum",
  "file": "sum.py",
  "input": "3\n",
  "output": "6\n"
}
```

`debug/steps.ini`

```ini
[debug]
stepDurationMs = 800
breakpoints = [3]
steps = [{"line":1,"note":"Reads n."},{"line":3,"variables":{"n":3},"output":"6\n"}]
```

Los formatos que puede tener un archivo indicado, los límites y lo que ocurre cuando un archivo no se puede usar están en [Una configuración en varios archivos](configuration.md).

## Ejecutar un programa

JavaScript corre en el navegador del lector, en un worker aparte de la página que se termina tras el tiempo permitido. El programa recibe `input` (todo el texto), `readLine()` (una línea a la vez) y un `console` que imprime en el panel Salida.

Los otros lenguajes necesitan compilador, así que corren en un servicio que eliges con `runner.url`. El contenedor envía el programa y la entrada y muestra lo que vuelve:

```json
{ "language": "python", "version": "*", "files": [{ "name": "code-sum.py", "content": "print(6)" }], "stdin": "3\n" }
```

```json
{ "run": { "stdout": "6\n", "stderr": "", "code": 0 }, "compile": { "stdout": "", "stderr": "", "code": 0 } }
```

Ese es el pedido y la respuesta del motor de ejecución Piston, que puedes alojar tú. Sin un servicio, esos lenguajes igual muestran el programa, la salida esperada y los pasos. El botón de reproducir junto a Editar lleva entonces los pasos directamente al último, para que el lector vea cómo termina el programa: la salida y las variables finales. Un programa sin pasos, o cambiado por el lector, tiene ese botón apagado, y el cambiado avisa que necesita un servicio para ejecutarse.

Con `editable`, el botón de editar abre el programa, su entrada y su salida esperada para escribir, en cualquier lenguaje. Tras una ejecución, o en el último paso, lo impreso se compara con la salida esperada y una diferencia se muestra como error. Restaurar devuelve los tres como los escribió el autor.

## Depurar

Un programa con `debug.steps` recibe la barra del depurador: reiniciar, retroceder un paso, reproducir o pausar, avanzar, continuar hasta el siguiente punto de interrupción, terminar y la velocidad. La línea en ejecución queda marcada, y los paneles muestran las variables (el valor que acaba de cambiar se destaca), la pila de llamadas, lo impreso hasta ahí y la nota del paso. Un clic en el número de una línea marca o quita un punto de interrupción.

Los pasos describen el programa tal como lo escribió el autor. Cuando el lector cambia el código, el depurador espera hasta que se restaure el original.
## Estudio de código

El visor público tiene una página para escribir un ejemplo desde cero: `/code-studio`, junto a `/introduction-guide`. Elige uno de los nueve lenguajes, escribe el programa, su entrada y su salida esperada, y añade los pasos del depurador: la línea, las variables (un `nombre = valor` por línea), la pila de llamadas, lo que se imprimió allí y una nota. El contenedor junto al formulario muestra el resultado mientras escribes, con el botón de reproducción, el depurador y, para JavaScript, una ejecución real en el navegador.

Dos botones descargan el resultado: la configuración (`code-<lenguaje>.json`, con el programa dentro) y el programa solo. La página también muestra la ruta y la entrada de menú para añadir a la configuración de una versión. Guarda la configuración en `gitpagedocs/docs/versions/<versión>/<idioma>/code/` y el programa se convierte en una página de tu documentación.

> Versión: 0.0.60
