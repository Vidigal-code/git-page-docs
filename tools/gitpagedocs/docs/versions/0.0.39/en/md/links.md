# Links container

Links is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid, code, downloads and the cover. A links route shows a title, a description and one card for each link: what the link is, its address and a button that follows it. Each link opens in a new tab or in place of the documentation, as its configuration says.

The container follows the active layout and its light or dark mode, and it behaves on every screen as the downloads container does. On a wide page the cards sit side by side, and the cards of a row that is not full grow to fill it. On a narrow screen each card takes the whole width, one under the other, and the links are shown a page at a time, with buttons to move between the pages.

To show a page of another site inside the documentation, in place of a link to it, use an HTML route with `url`.

## Routes

A route lists one configuration per language of the site under `routesLinks`, and `menusHeaderLinks` puts it in the menu. `links` takes its place in `hierarchyPage` and `hierarchyMenu`, and `?only=links` opens the container on its own. The files of a version are kept in the `links` folder of each language.

```json
{
  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9, "links": 10 },
  "routesLinks": [
    {
      "id": 110,
      "path": { "en": "docs/en/links/links.json", "pt": "docs/pt/links/links.json" },
      "title": { "en": "Useful links", "pt": "Links úteis" },
      "titleIsVisible": true
    }
  ],
  "menusHeaderLinks": [
    { "id": 110, "en": { "title": "Links", "pathClick": "page:110" }, "pt": { "title": "Links", "pathClick": "page:110" } }
  ]
}
```

The title, description, container style, authorization, pagination and fullscreen keys of the other routes work here too. When the route has no title or description, the ones of the configuration file are used.

## The configuration file

The `path` of a route names a configuration: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`. All of them say the same things.

```json
{
  "title": "Useful links",
  "description": "Where to go from here.",
  "columns": 2,
  "target": "newTab",
  "button": { "label": "Open", "icon": "FiExternalLink", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "Repository", "description": "The source code.", "url": "https://github.com/me/project" },
    { "title": "API reference", "url": "https://api.example.com/docs", "target": "sameTab",
      "button": { "label": "Go to the API", "icon": "FiArrowRight", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } }
  ]
}
```

| Key | What it does |
| --- | --- |
| `title`, `description` | Text above the cards, used when the route does not set its own |
| `columns` | Most cards in one row on a wide screen, from 1 to 4. When absent, the number of links decides: 2 for 2 to 4 links, 3 for 5 to 9, 4 beyond |
| `pageSize` | Most cards shown at once on a narrow screen (default 4); the others are on the next pages |
| `target` | Where every link opens: `newTab` (the default) or `sameTab`; each link changes it when it needs |
| `button` | The button of every link; each link changes what it needs |
| `items` | The links, in the order they are shown (up to 100) |

Each link of `items`:

| Key | What it does |
| --- | --- |
| `title`, `description` | What is said about the link |
| `url` | Address the link leads to (`http` or `https`) |
| `target` | `newTab` opens the address in a new tab and keeps the documentation open; `sameTab` opens it in place of the documentation |
| `button` | The button of this link |

A link needs its `url`. An address that is not `http` or `https` is refused, and the container says which link had the problem.

## The button

| Key | What it does |
| --- | --- |
| `label` | Text of the button; the text of the language menu when absent |
| `icon` | Tag of a React icon (`FiExternalLink`, `FiArrowRight`) |
| `iconVisible` | `false` hides the icon |
| `width` | `full` (as wide as the card, the default) or `auto` (as wide as its text) |
| `css` | CSS declarations applied to the button |
| `lightCss`, `darkCss` | CSS declarations for the light and the dark mode, in place of `css` |

## XML

Every text key is a child element or an attribute, `<button>` holds the button of all links or of one, and each `<item>` is one link.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<links columns="2" target="newTab">
  <title>Useful links</title>
  <description>Where to go from here.</description>
  <button label="Open" icon="FiExternalLink" iconVisible="true" width="full"/>
  <item url="https://github.com/me/project">
    <title>Repository</title>
    <description>The source code.</description>
  </item>
  <item url="https://api.example.com/docs" target="sameTab">
    <title>API reference</title>
    <button label="Go to the API" icon="FiArrowRight"/>
  </item>
</links>
```

## JavaScript and TypeScript

A `.config.js` or `.config.ts` file exports the same object. It is read as data, never run.

```ts
const config = {
  title: "Useful links",
  target: "newTab",
  items: [
    { title: "Repository", url: "https://github.com/me/project" },
    { title: "API reference", url: "https://api.example.com/docs", target: "sameTab" },
  ],
};

export default config;
```

## Text files and several files

A `.txt` file has one `key = value` on each line. A dot in the name puts a key inside another, `#` and `;` start a comment, and a list or an object is a JSON value written on one line:

`links.txt`

```txt
# Where the links open, and the label of their button.
title = Useful links
target = newTab
button.label = Open
items = [{"title":"Repository","url":"https://github.com/me/project"},{"title":"Site","url":"https://example.com"}]
```

An `.ini` file is the same with sections: the keys after a `[name]` line go inside `name`.

`links.ini`

```ini
title = Useful links
target = newTab
items = [{"title":"Repository","url":"https://github.com/me/project"},{"title":"Site","url":"https://example.com"}]

[button]
label = Open
```

Any of these files can name others in `extends`, to keep in one place what several configurations repeat. The files are joined in the order they are named, lists one after the other, and the keys of the configuration itself are applied last. A path written inside a joined file starts at the folder of the configuration the route names. The files below give the same result as the ones above:

`links.json`

```json
{
  "extends": [
    "shared/button.ini",
    "shared/project.json"
  ],
  "title": "Useful links",
  "items": [
    {
      "title": "Site",
      "url": "https://example.com"
    }
  ]
}
```

`shared/button.ini`

```ini
target = newTab

[button]
label = Open
```

`shared/project.json`

```json
{
  "items": [
    {
      "title": "Repository",
      "url": "https://github.com/me/project"
    }
  ]
}
```

The formats a named file can have, the limits and what happens when a file cannot be used are in [A configuration in several files](configuration.md).

> Version: 0.0.39
