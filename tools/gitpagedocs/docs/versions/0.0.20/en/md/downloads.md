# Downloads container

Downloads is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid and code. A downloads route shows a title, a description and one card for each file: what the file is, its name, its size and a button that saves it. A route may list one file or many.

A file can have any format: `.txt`, `.zip`, `.rar`, `.png`, `.pdf`, `.csv`, an installer, anything a browser can save. The container follows the active layout and its light or dark mode. On a wide page the cards sit side by side, and the cards of a row that is not full grow to fill it: three files are two above and one below, as wide as both. On a narrow screen or a phone they stand one under the other, centered, each with a button as wide as the card, four to a page.

## Routes

A route lists one configuration per language of the site under `routesDownloads`, and `menusHeaderDownloads` puts it in the menu. `downloads` takes its place in `hierarchyPage` and `hierarchyMenu`, and `?only=downloads` opens the container on its own. The files of a version are kept in the `downloads` folder of each language: `docs/versions/<version>/<language>/downloads/`.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8 },
  "routesDownloads": [
    {
      "id": 90,
      "path": { "en": "docs/en/downloads/downloads.json", "pt": "docs/pt/downloads/downloads.json" },
      "title": { "en": "Files to download", "pt": "Arquivos para baixar" },
      "titleIsVisible": true
    }
  ],
  "menusHeaderDownloads": [
    { "id": 90, "en": { "title": "Downloads", "pathClick": "page:90" }, "pt": { "title": "Downloads", "pathClick": "page:90" } }
  ]
}
```

The title, description, container style, authorization, pagination and fullscreen keys of the other routes work here too. When the route has no title or description, the ones of the configuration file are used.

## The configuration file

The `path` of a route names a configuration: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`. All of them say the same things.

```json
{
  "title": "Files to download",
  "description": "Everything you need to start.",
  "columns": 2,
  "button": { "label": "Download", "icon": "FiDownload", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "First steps", "description": "A short text.", "size": "1 KB", "file": "getting-started.txt" },
    { "title": "Starter kit", "file": "files/starter-kit.zip", "fileName": "my-kit.zip",
      "button": { "label": "Download the kit", "icon": "FiPackage", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } },
    { "title": "Picture", "file": "logo.png" },
    { "title": "From another site", "url": "https://example.com/files/manual.rar" }
  ]
}
```

| Key | What it does |
| --- | --- |
| `title`, `description` | Text above the cards, used when the route does not set its own |
| `columns` | Most cards in one row on a wide screen, from 1 to 4. When absent, the number of files decides: 2 for 2 to 4 files, 3 for 5 to 9, 4 beyond |
| `pageSize` | Most cards shown at once on a narrow screen (default 4); the others are on the next pages, with buttons to move between them |
| `button` | The button of every file; each file changes what it needs |
| `items` | The files, in the order they are shown (up to 100) |

Each file of `items`:

| Key | What it does |
| --- | --- |
| `title`, `description` | What is said about the file |
| `file` | Path of the file, relative to the folder of the configuration; subfolders are allowed |
| `url` | Address of a file kept somewhere else (`http` or `https`); used in place of `file` |
| `fileName` | Name the file is saved with; the name of the file when absent |
| `size` | Size shown beside the name, as you write it (`2 MB`) |
| `button` | The button of this file |

A file has `file` or `url`, one of the two. A path that leaves the folder of the configuration (`../`), an absolute path and an address that is not `http` or `https` are refused, and the container says which file had the problem.

## The button

| Key | What it does |
| --- | --- |
| `label` | Text of the button; the text of the language menu when absent |
| `icon` | Tag of a React icon (`FiDownload`, `FiPackage`) |
| `iconVisible` | `false` hides the icon |
| `width` | `full` (as wide as the card, the default) or `auto` (as wide as its text) |
| `css` | CSS declarations applied to the button |
| `lightCss`, `darkCss` | CSS declarations for the light and the dark mode, in place of `css` |

## XML

Every text key is a child element or an attribute, `<button>` holds the button of all files or of one, and each `<item>` is one file.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<downloads columns="2">
  <title>Files to download</title>
  <description>Everything you need to start.</description>
  <button label="Download" icon="FiDownload" iconVisible="true" width="full"/>
  <item file="getting-started.txt" size="1 KB">
    <title>First steps</title>
    <description>A short text.</description>
  </item>
  <item file="files/starter-kit.zip" fileName="my-kit.zip">
    <title>Starter kit</title>
    <button label="Download the kit" icon="FiPackage"/>
  </item>
</downloads>
```

## JavaScript and TypeScript

A `.config.js` or `.config.ts` file exports the same object. The file is read as data: it is not run.

```ts
const config = {
  title: "Files to download",
  columns: 2,
  items: [
    { title: "First steps", file: "getting-started.txt" },
    { title: "Starter kit", file: "files/starter-kit.zip" },
  ],
};

export default config;
```

## Text files and several files

A `.txt` file has one `key = value` on each line. A dot in the name puts a key inside another, `#` and `;` start a comment, and a list or an object is a JSON value written on one line:

`downloads.txt`

```txt
# The columns and the label of every button.
title = Files
columns = 2
button.label = Download
items = [{"title":"Guide","file":"guide.pdf"},{"title":"Source","url":"https://example.com/project.zip"}]
```

An `.ini` file is the same with sections: the keys after a `[name]` line go inside `name`.

`downloads.ini`

```ini
title = Files
columns = 2
items = [{"title":"Guide","file":"guide.pdf"},{"title":"Source","url":"https://example.com/project.zip"}]

[button]
label = Download
```

Any of these files can name others in `extends`, to keep in one place what several configurations repeat. The files are joined in the order they are named, lists one after the other, and the keys of the configuration itself are applied last. A path written inside a joined file starts at the folder of the configuration the route names. The files below give the same result as the ones above:

`downloads.json`

```json
{
  "extends": [
    "shared/button.ini",
    "shared/guide.json"
  ],
  "title": "Files",
  "items": [
    {
      "title": "Source",
      "url": "https://example.com/project.zip"
    }
  ]
}
```

`shared/button.ini`

```ini
columns = 2

[button]
label = Download
```

`shared/guide.json`

```json
{
  "items": [
    {
      "title": "Guide",
      "file": "guide.pdf"
    }
  ]
}
```

The formats a named file can have, the limits and what happens when a file cannot be used are in [A configuration in several files](configuration.md).

## How a file is saved

The button fetches the file and hands it to the browser with its name, so a text or a picture is saved instead of being opened. When the file is on another site that does not allow this, it is opened in a new tab and the container says so.

The texts of the container (`downloadsDownload`, `downloadsDownloading`, `downloadsFailed`, `downloadsEmpty`, `downloadsIssues`, `downloadsPages`, `downloadsPage`, `downloadsPreviousPage`, `downloadsNextPage`) are in the language menu, like every other text of the site.

> Version: 0.0.20
