# Mermaid diagrams

Mermaid is a content type of its own, beside Markdown, HTML, source code, video, audio and PDF. A diagram route opens in a container where the reader moves and zooms the diagram, reads its source, copies it and downloads it as `.mmd` or SVG. A route can also carry **scenarios**: named walks through the diagram, played step by step with play, pause, step, restart and speed controls.

Diagrams follow the active layout: the surface, text, border and accent colors of the theme are applied to the diagram, and it is drawn again when the reader changes the theme or its light or dark mode.

## Routes

Add `routesMmd`, `menusHeaderMmd` and the `mmd` position to a version configuration:

```json
{
  "routesMmd": [
    {
      "id": 70,
      "title": { "en": "Publishing flow" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid.mmd" }
    },
    {
      "id": 71,
      "title": { "en": "Checkout scenarios" },
      "path": { "en": "gitpagedocs/docs/versions/<version>/en/mmd/mermaid-config.json" }
    }
  ],
  "menusHeaderMmd": [
    { "id": 70, "en": { "title": "Publishing flow", "pathClick": "page:70" } },
    { "id": 71, "en": { "title": "Checkout scenarios", "pathClick": "page:71" } }
  ],
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 },
  "hierarchyMenu": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 }
}
```

`path` holds one file per language and decides what the route shows:

| File | Result |
| --- | --- |
| `.mmd` or `.mermaid` | The diagram alone, with every Mermaid diagram type. |
| `.json` | A scenario configuration. |
| `.js`, `.mjs` or `.ts` | The same configuration as the literal of `export default`. |
| `.txt` or `.ini` | The same configuration as lines of `key = value`. |

The menu opens a diagram route with `page:<id>`. Title, description, margins, fullscreen, authorization and pagination work as in the other containers.

## Scenario configuration

```json
{
  "title": "Checkout flow",
  "diagram": "mermaid-checkout.mmd",
  "playback": { "stepDurationMs": 1600, "speeds": [0.5, 1, 1.5, 2], "defaultSpeed": 1, "autoPlay": false, "loop": false },
  "scenarios": [
    {
      "id": "declined",
      "title": "Payment declined",
      "outcome": "failure",
      "steps": [
        { "title": "Cart", "nodes": ["cart"], "status": "active" },
        { "title": "Payment", "nodes": ["payment"], "edges": ["stock->payment"], "status": "active" },
        { "title": "Declined", "nodes": ["declined"], "edges": ["approved->declined"], "status": "failure", "durationMs": 2400 }
      ]
    }
  ],
  "details": {
    "payment": "The card goes to the payment provider.",
    "stock": { "title": "Stock check", "text": "Every item is reserved for ten minutes." }
  }
}
```

| Key | Meaning |
| --- | --- |
| `diagram` | A `.mmd` file in the folder of the configuration, or in a subfolder of it. |
| `source` | The diagram text written in the configuration. Use it instead of `diagram`. |
| `title`, `description` | Shown when the route itself has no title or description. |
| `playback.stepDurationMs` | Time each step stays on screen at speed 1 (100 to 60000). Default 1600. |
| `playback.speeds`, `playback.defaultSpeed` | Speeds offered to the reader (0.1 to 8) and the one selected first. |
| `playback.autoPlay`, `playback.loop` | Start playing when the diagram opens; start again after the last step. |
| `scenarios[].outcome` | `success`, `failure` or `neutral`. Success and failure show a badge. |
| `steps[].nodes` | Node ids as written in the diagram source. |
| `steps[].edges` | Connections written as `from->to` with those ids. |
| `steps[].selectors` | CSS selectors inside the rendered diagram, for diagram types without node ids. |
| `steps[].status` | `active`, `success`, `failure` or `warning`: the color of the mark. Default `active`. |
| `steps[].title`, `steps[].description`, `steps[].durationMs` | The text of the step and its own duration. |
| `details.<node id>` | Information of a node: a text, or `title` and `text`. The node gets a question mark that opens it. |

Steps already shown keep their mark, so the path walked stays visible. Node and edge matching is built for flowcharts; in a sequence diagram `nodes` takes participant names, and any diagram type accepts `selectors`.

## Information of a node

A node named in `details` gets a question mark on its corner. A click, a touch or Enter on the mark opens a dialog in the middle of the
window with the title and the text of that node; the X, Escape or a click outside closes it. Without a `title` the dialog uses the text
drawn in the node. A line break in `text` is kept, up to 5000 characters per node. The marks are hidden while the diagram is edited and
are left out of the downloaded SVG.

## JavaScript and TypeScript files

```ts
const config = {
  source: `flowchart LR
    commit --> build --> test`,
  scenarios: [
    { id: "green", title: "Everything passes", outcome: "success", steps: [{ nodes: ["build"], edges: ["commit->build"], status: "success" }] },
  ],
};

export default config;
```

A script file is read as data and is never executed. The viewer accepts the object literal of `export default`, directly, through one constant or inside a helper call, with strings, numbers, booleans, `null`, arrays and objects. Types, imports and comments are ignored. Function calls, variables and template expressions (`${...}`) are reported as a problem.

## Text files and several files

A `.txt` file has one `key = value` on each line. A dot in the name puts a key inside another, `#` and `;` start a comment, and a list or an object is a JSON value written on one line:

`mermaid-config.txt`

```txt
# The diagram and the scenarios that walk through it.
title = Publishing flow
diagram = flow.mmd
playback.stepDurationMs = 900
scenarios = [{"id":"publish","title":"Publish","outcome":"success","steps":[{"nodes":["build"],"edges":["write->build"]},{"nodes":["publish"],"edges":["build->publish"],"status":"success"}]}]
```

An `.ini` file is the same with sections: the keys after a `[name]` line go inside `name`.

`mermaid-config.ini`

```ini
title = Publishing flow
diagram = flow.mmd
scenarios = [{"id":"publish","title":"Publish","outcome":"success","steps":[{"nodes":["build"],"edges":["write->build"]},{"nodes":["publish"],"edges":["build->publish"],"status":"success"}]}]

[playback]
stepDurationMs = 900
```

Any of these files can name others in `extends`, to keep in one place what several configurations repeat. The files are joined in the order they are named, lists one after the other, and the keys of the configuration itself are applied last. A path written inside a joined file starts at the folder of the configuration the route names. The files below give the same result as the ones above:

`mermaid-config.json`

```json
{
  "extends": [
    "shared/playback.ini",
    "scenarios/publish.json"
  ],
  "title": "Publishing flow",
  "diagram": "flow.mmd"
}
```

`shared/playback.ini`

```ini
[playback]
stepDurationMs = 900
```

`scenarios/publish.json`

```json
{
  "scenarios": [
    {
      "id": "publish",
      "title": "Publish",
      "outcome": "success",
      "steps": [
        {
          "nodes": [
            "build"
          ],
          "edges": [
            "write->build"
          ]
        },
        {
          "nodes": [
            "publish"
          ],
          "edges": [
            "build->publish"
          ],
          "status": "success"
        }
      ]
    }
  ]
}
```

The formats a named file can have, the limits and what happens when a file cannot be used are in [A configuration in several files](configuration.md).

## Diagrams inside a Markdown page

A fenced block marked `mermaid` or `mmd` in any Markdown page is drawn as a diagram, with the colors of the active layout and never wider than the page. Its source stays available under the diagram. Use a `routesMmd` route when the reader needs zoom, pan, downloads or scenarios.

```mermaid
flowchart LR
  A[Write the page] --> B{Diagram needed?}
  B -- yes --> C[Add a mermaid fence]
  B -- no --> D[Publish]
  C --> D
```

## Problems in a file

A file that cannot be read, a configuration that is not valid and every invalid value are listed above the diagram, each with the file name and the reason. Valid parts are still rendered. When Mermaid cannot draw the diagram, the container shows the source.

## Examples in this documentation

Open **Diagrams** in the menu:

- `mermaid.mmd`: a plain flowchart.
- `mermaid-config.json`: a checkout flow with one successful and two failing scenarios, using `mermaid-checkout.mmd`.
- `mermaid-config.js`: a delivery pipeline written inline, played in a loop.
- `mermaid-config.ts`: a typed sign-in flow with subgraphs, using `mermaid-login.mmd`.

## Editing a diagram in the page

Set `editable` to `true` in a route of `routesMmd` to let the reader edit its diagram. The container then shows an edit button that opens the editor above the diagram:

```json
{ "id": 70, "path": { "en": "docs/flow.mmd" }, "editable": true }
```

- **Direction**: top to bottom, left to right, bottom to top or right to left.
- **Blocks**: add, rename and remove blocks, and choose their shape: rectangle, rounded rectangle, start or end, decision, circle, double circle, database, subprocess, preparation, input or output, trapezoid and manual operation. A block keeps the colors of the theme or takes one of six colors, and **Duplicate** adds a copy of it.
- **Connections**: connect two blocks with an arrow, a line without arrow, a dotted arrow, a thick arrow or an arrow at both ends, with an optional text; **Reverse the direction** swaps its ends.
- **Groups**: create named groups and place blocks in them.
- **Source**: the Mermaid text is always editable, for every diagram type. The visual editor covers flowcharts made of blocks, connections and groups; for anything else, edit the source.
- **New diagram** starts a flowchart from one block, and **Restore the original** returns to the published diagram.
- **Undo** and **Redo** go back and forward through the changes; a text typed without a pause is one step.

A flowchart is edited in two modes, chosen at the top of the editor. **Form** lists the blocks, connections and groups in fields. **Drag and create** edits the diagram itself: drag a shape onto the diagram to add a block, drag one block onto another to connect them, or onto an empty area to create a connected block. A click selects a block, a group or a connection, whose fields appear in the editor, and a double click goes to its text. With the diagram focused, Delete removes the selection, Ctrl + D duplicates the selected block, Ctrl + Z undoes, Ctrl + Y redoes (⌘ on macOS) and Esc clears the selection. Blocks are placed by the diagram layout, so they are not moved by hand.

The diagram is drawn again as it changes, and the copy and download buttons use the edited version, so a diagram built in the page is saved as a `.mmd` file ready for a route. Nothing is written to the site: the edit lives in the page until it is reloaded. Without `editable`, the diagram is read-only.

## Keyboard and pointer

The diagram opens whole and centered, with a margin around it, and stays so as the window changes until you zoom. Drag to move it, or press the arrow buttons over the diagram. Zoom with the buttons, with Ctrl + scroll (⌘ on macOS) or by typing a percentage from 25% to 800% in the zoom field. With the diagram focused, the arrow keys move it, `+` and `-` zoom, and `0` shows the whole diagram again.

> Version: 0.0.54
