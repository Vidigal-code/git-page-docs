# Cover container

Home is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid, code and downloads. A cover route is the front page of a documentation: a short line, a title, a subtitle, an introduction, a command ready to copy, calls to action that open a page or an address, a video and a row of highlights. Everything it shows comes from one configuration file, so the cover is yours from the first word to the last color.

The cover is as tall as the screen and follows the active layout and its light or dark mode. Its parts fade and rise into place one after the other, a light entrance that respects the reduced-motion preference of the reader. On a wide page the introduction and the video sit side by side; on a narrow one they are one under the other, and the video opens in fullscreen as soon as it plays.

## Routes

A route lists one configuration per language of the site under `routesHome`, and `menusHeaderHome` puts it in the menu. `home` takes its place in `hierarchyPage` and `hierarchyMenu`, and `?only=home` opens the cover on its own, with nothing of the documentation around it. The files of a cover are kept in the `home` folder of each language.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6, "code": 7, "downloads": 8, "home": 9 },
  "routesHome": [
    {
      "id": 100,
      "path": { "en": "docs/en/home/home.json", "pt": "docs/pt/home/home.json" },
      "title": { "en": "Cover", "pt": "Capa" }
    }
  ],
  "menusHeaderHome": [
    { "id": 100, "en": { "title": "Cover", "pathClick": "page:100" }, "pt": { "title": "Capa", "pathClick": "page:100" } }
  ]
}
```

The container style, authorization and pagination keys of the other routes work here too. The title of the route is used when the configuration file has none.

## The configuration file

The `path` of a route names a configuration: `.json`, `.xml`, `.config.js` or `.config.ts`. All four say the same things, and every key is optional.

```json
{
  "eyebrow": "Documentation",
  "title": "My project",
  "subtitle": "What the project does, in one line.",
  "introduction": "A paragraph that says what the reader finds in these pages.",
  "command": "npm install my-project",
  "motion": true,
  "lightCss": "background: #f8fafc;",
  "darkCss": "background: #0b1020;",
  "actions": [
    { "label": "Open the documentation", "route": 1, "style": "primary", "icon": "FiBookOpen" },
    { "label": "See it on GitHub", "url": "https://github.com/me/my-project", "style": "secondary", "icon": "FiGithub" }
  ],
  "video": { "file": "introduction.mp4", "title": "Introduction", "poster": "introduction.jpg", "captions": "introduction.vtt" },
  "features": [
    { "title": "Fast", "description": "Ready in one command.", "icon": "FiZap" },
    { "title": "Open", "description": "Everything is in your repository.", "icon": "FiUnlock" }
  ]
}
```

| Key | What it does |
| --- | --- |
| `eyebrow` | Short line above the title |
| `title`, `subtitle` | The name of the documentation and what it is, in one line |
| `introduction` | Paragraph that introduces the documentation |
| `command` | A command shown ready to copy, with a copy button |
| `motion` | `false` shows the cover with no entrance animation (default `true`) |
| `css` | CSS declarations applied to the cover |
| `lightCss`, `darkCss` | CSS declarations for the light and the dark mode, in place of `css` |
| `actions` | The calls to action, in the order they are shown (up to 6) |
| `video` | The video of the cover |
| `features` | The highlights under the introduction (up to 12) |

## Calls to action

| Key | What it does |
| --- | --- |
| `label` | Text of the action (required) |
| `route` | Id of the page of the documentation the action opens |
| `url` | Address the action opens (`http` or `https`); used in place of `route` |
| `style` | `primary` (the default) or `secondary` |
| `icon` | Tag of a React icon (`FiBookOpen`) |
| `newTab` | Opens in a new tab; the default for a `url` |
| `css`, `lightCss`, `darkCss` | CSS declarations applied to the action |

An action has `route` or `url`, one of the two. A `route` keeps the language, the version and the theme the reader is using.

## The video

| Key | What it does |
| --- | --- |
| `file` | Path of the video, relative to the folder of the configuration |
| `url` | Address of a video kept somewhere else (`http` or `https`); used in place of `file` |
| `title` | Name of the video for assistive technology |
| `poster` | Picture shown before the video plays: a file of the folder or an address |
| `captions` | WebVTT file with the captions: a file of the folder or an address |

The video uses the player of the browser, and while it plays the radio and the audio tracks of the site are paused. On a phone and on any narrow screen, playing the video opens it in fullscreen. A path that leaves the folder of the configuration (`../`), an absolute path and an address that is not `http` or `https` are refused, and the cover says what had the problem.

## Highlights

Each entry of `features` has a `title` (required), a `description` and an `icon`. They are laid out in as many columns as the width allows.

## XML

Every text key is a child element or an attribute, each `<action>` is a call to action, `<video>` is the video and each `<feature>` is a highlight.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<home motion="true">
  <eyebrow>Documentation</eyebrow>
  <title>My project</title>
  <subtitle>What the project does, in one line.</subtitle>
  <introduction>A paragraph that says what the reader finds in these pages.</introduction>
  <command>npm install my-project</command>
  <action label="Open the documentation" route="1" style="primary" icon="FiBookOpen"/>
  <action label="See it on GitHub" url="https://github.com/me/my-project" style="secondary"/>
  <video file="introduction.mp4" title="Introduction" poster="introduction.jpg" captions="introduction.vtt"/>
  <feature icon="FiZap">
    <title>Fast</title>
    <description>Ready in one command.</description>
  </feature>
</home>
```

## JavaScript and TypeScript

A `.config.js` or `.config.ts` file exports the same object. The file is read as data: it is not run.

```ts
const config = {
  title: "My project",
  introduction: "A paragraph that says what the reader finds in these pages.",
  actions: [{ label: "Open the documentation", route: 1 }],
  video: { url: "https://example.com/videos/introduction.mp4" },
};

export default config;
```

The texts of the container (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`) are in the language menu, like every other text of the viewer.

> Version: 0.0.14
