# Code container

Code is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF and Mermaid. A code route opens a small development environment in the page: the program with its colors and line numbers, its input, its output, a Run button and a debugger that follows the program line by line. It is made for teaching and for documenting: the reader sees what a program does, changes it and tries again.

Nine languages are known: Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go and C. The container follows the active layout and its light or dark mode, and it fits the width it is given: on a wide page the program sits beside its panels; on a narrow one, and on a phone, everything stacks in one column and the buttons grow to the size of a finger.

## Routes

A route lists one file per language of the site under `routesCode`, and `menusHeaderCode` puts it in the menu. `code` takes its place in `hierarchyPage` and `hierarchyMenu`, and `?only=code` opens the container on its own.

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

| Key | What it does |
| --- | --- |
| `path` | A source file (`.java`, `.rs`, `.py`, `.cs`, `.cpp`, `.ts`, `.js`, `.go`, `.c`) or a configuration (`.json`, `.xml`, `.config.js`, `.config.ts`, `.txt`, `.ini`) |
| `editable` | `true` lets the reader change the program in the page; nothing is saved to the site |
| `runner.url` | Address of the service that runs the programs (HTTPS, or HTTP on `localhost`) |
| `runner.timeoutMs` | Longest time one run may take, from 1000 to 60000 (default 10000) |

The title, description, container style, authorization, pagination and fullscreen keys of the other routes work here too.

## The configuration file

A configuration file names the program and adds what a source file alone cannot say: the input, the expected output and the steps of the debugger.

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

| Key | What it does |
| --- | --- |
| `file` | Source file in the folder of the configuration; its extension tells the language |
| `source` and `language` | The program written inside the file, instead of `file` |
| `input` | What the program reads from standard input |
| `output` | What the program is expected to print; after a run the container tells whether the output matches |
| `debug.steps` | One entry per stop of the program: `line`, `variables`, `stack`, `output` (what that step prints) and `note` |
| `debug.breakpoints` | Lines the debugger stops at from the start |
| `debug.stepDurationMs` | Time one step stays on screen while the steps play, from 100 to 60000 |

Every problem of a file is shown to the reader above the container, and what is valid is kept.

## Configuration formats

The same keys, in camelCase, can be written in six formats. The examples of this documentation use the first four.

| File | Format |
| --- | --- |
| `name.json` | JSON |
| `name.xml` | XML: the text keys are elements or attributes of the root; `<debug>` holds `<breakpoint line="5"/>` and `<step line="5">` elements, each step with `<variable name="n">`, `<frame>`, `<output>` and `<note>` |
| `name.config.js` | JavaScript module with `export default` |
| `name.config.ts` | TypeScript module with `export default` |
| `name.txt` | Lines of `key = value` |
| `name.ini` | The same lines, under `[section]` lines |

The `.config` part of the name tells a configuration apart from a program written in JavaScript or TypeScript. A script configuration is read as data and never executed: only the object it exports is used.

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

## Text files and several files

A `.txt` file has one `key = value` on each line. A dot in the name puts a key inside another, `#` and `;` start a comment, and a list or an object is a JSON value written on one line:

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

An `.ini` file is the same with sections: the keys after a `[name]` line go inside `name`.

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

Any of these files can name others in `extends`, to keep in one place what several configurations repeat. The files are joined in the order they are named, lists one after the other, and the keys of the configuration itself are applied last. A path written inside a joined file starts at the folder of the configuration the route names. The files below give the same result as the ones above:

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

The formats a named file can have, the limits and what happens when a file cannot be used are in [A configuration in several files](configuration.md).

## Running a program

JavaScript runs in the browser of the reader, in a worker apart from the page that is ended after the time allowed. The program gets `input` (all the text), `readLine()` (one line at a time) and a `console` that prints to the Output panel.

The other languages need a compiler, so they run on a service you choose with `runner.url`. The container sends the program and its input and shows what comes back:

```json
{ "language": "python", "version": "*", "files": [{ "name": "code-sum.py", "content": "print(6)" }], "stdin": "3\n" }
```

```json
{ "run": { "stdout": "6\n", "stderr": "", "code": 0 }, "compile": { "stdout": "", "stderr": "", "code": 0 } }
```

This is the request and the answer of the Piston execution engine, which you can host yourself. Without a service, those languages still show the program, its expected output and its steps. The play button beside Edit then takes the steps straight to the last one, so the reader sees how the program ends: its final output and variables. A program without steps, or one the reader changed, has that button turned off, and a changed one tells that it needs a service to run.

With `editable`, the edit button opens the program, its input and its expected output for writing, in every language. After a run, or at the last step, what was printed is compared with the expected output and a difference is told as an error. Restore brings the three back as the author wrote them.

## Debugging

A program with `debug.steps` gets a debugger bar: restart, step back, play or pause, step, continue to the next breakpoint, stop, and the speed. The line being run is marked, and the panels show the variables (a value that has just changed is highlighted), the call stack, what was printed so far and the note of the step. A click on a line number sets or clears a breakpoint.

The steps describe the program as the author wrote it. When the reader changes the code, the debugger waits until the original is restored.
## Code studio

The public viewer has a page to write an example from nothing: `/code-studio`, beside `/introduction-guide`. Choose one of the nine languages, write the program, its input and its expected output, and add the steps of the debugger: the line, the variables (one `name = value` per line), the call stack, what was printed there and a note. The container beside the form shows the result while you write, with the play button, the debugger and, for JavaScript, a real run in the browser.

Two buttons download the result: the configuration (`code-<language>.json`, the program included) and the program alone. The page also shows the route and the menu entry to add to the configuration of a version. Save the configuration in `gitpagedocs/docs/versions/<version>/<lang>/code/` and the program becomes a page of your documentation.

> Version: 0.0.27
