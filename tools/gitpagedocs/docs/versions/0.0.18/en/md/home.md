# Cover container

Home is a content type of its own, beside Markdown, HTML, source code, video, audio, PDF, Mermaid, code and downloads. A cover route is the front page of a documentation: a short line, a title, a subtitle, an introduction, a command ready to copy, calls to action that open a page or an address, a video and a row of highlights. Everything it shows comes from one configuration file, so the cover is yours from the first word to the last color.

The cover is as tall as the screen and follows the active layout and its light or dark mode. Its parts fade and rise into place one after the other, a light entrance that respects the reduced-motion preference of the reader. On a wide page the introduction and the video sit side by side; on a narrow one they are one under the other, and the video opens in fullscreen as soon as it plays.

## Routes

A route lists one configuration per language of the site under `routesHome`, and `menusHeaderHome` puts it in the menu. `home` takes its place in `hierarchyPage` and `hierarchyMenu`, and `?only=home` opens the cover on its own, with nothing of the documentation around it. The files of a cover are kept in the `home` folder of each language.

```json
{
  "hierarchyPage": { "home": 0, "md": 1, "sourceViewer": 2, "html": 3, "video": 4, "audio": 5, "pdf": 6, "mmd": 7, "code": 8, "downloads": 9 },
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

The `path` of a route names a configuration: `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`. All of them say the same things, and every key is optional.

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
| `motion` | `false` shows the cover with no entrance animation (default `true`); an object says how it moves |
| `css` | CSS declarations applied to the cover |
| `lightCss`, `darkCss` | CSS declarations for the light and the dark mode, in place of `css` |
| `actions` | The calls to action, in the order they are shown (up to 6) |
| `video` | The video of the cover |
| `audio` | The audio of the cover, under its calls to action |
| `image` | The image beside the introduction, for a cover without a video |
| `features` | The highlights under the introduction (up to 12) |
| `align` | `start`, `center` or `end`: how the introduction is aligned. `auto` (the default) centers a cover without media and starts one with it |
| `mediaPosition` | `start` puts the video or the image before the introduction; `end` (the default) after it |
| `fullHeight` | `false` makes the cover as tall as what it shows, in place of as tall as the screen (default `true`) |
| `sideMargin` | Space at the left and at the right of the cover opened on its own (`?only=home`): `{ "min": 20, "max": 64, "fluid": 4 }`. `min` (0 to 200) and `max` (0 to 400) are pixels, the least on a narrow screen and the most on a wide one; `fluid` (0 to 25) is the share of the width of the screen, in percent, taken between the two. What is left out keeps its default, the values shown here; in `.xml`, `<sideMargin min="20" max="64" fluid="4"/>`. The cover generated with this documentation keeps wider sides: `{ "min": 24, "max": 112, "fluid": 6 }` |
| `sections` | The parts of the cover under its highlights, in the order they are shown (up to 12) |
| `navigation` | A link back and a link forward, with the look of the previous and next buttons of the documentation |

## Calls to action

| Key | What it does |
| --- | --- |
| `label` | Text of the action (required) |
| `route` | Id of the page of the documentation the action opens |
| `url` | Address the action opens (`http` or `https`); used in place of `route` |
| `style` | `primary` (the default) or `secondary` |
| `icon` | Tag of a React icon (`FiBookOpen`) |
| `open` | How it opens: `direct` shows the page in place, without loading the site again, as the previous and next buttons of the documentation do (the default for a `route`); `sameTab` loads the address in the tab; `newTab` opens a new tab (the default for a `url`) |
| `newTab` | Short for `open`: `true` is `newTab`; `false` is `direct` for a `route` and `sameTab` for a `url`. `open` wins when both are written |
| `css`, `lightCss`, `darkCss` | CSS declarations applied to the action |

An action has `route` or `url`, one of the two. A `route` keeps the language, the version and the theme the reader is using. Only a `route` opens as `direct`, since a `url` leaves the documentation. A `direct` link is still a link: its address can be copied, and Ctrl or the middle button open it in another tab.

## The video

| Key | What it does |
| --- | --- |
| `file` | Path of the video, relative to the folder of the configuration |
| `url` | Address of a video kept somewhere else, or of a video on a platform (`http` or `https`); used in place of `file` |
| `provider` | The platform that plays the `url`, when the address does not tell it |
| `title` | Name of the video for assistive technology |
| `poster` | Picture shown before the video plays: a file of the folder or an address |
| `captions` | WebVTT file with the captions: a file of the folder or an address |

The video uses the player of the browser, and while it plays the radio and the audio tracks of the site are paused. On a phone and on any narrow screen, playing the video opens it in fullscreen. A path that leaves the folder of the configuration (`../`), an absolute path and an address that is not `http` or `https` are refused, and the cover says what had the problem.

An address of YouTube, Vimeo, Spotify, SoundCloud, Bandcamp, Deezer, TikTok, X, LinkedIn or Instagram is played by the player of that platform: the cover tells the platform by the site of the address, and `provider` names it when you prefer to say it (`youtube`, `vimeo`, `spotify`, `soundcloud`, `bandcamp`, `deezer`, `tiktok`, `x`, `linkedin`, `instagram`). For any other platform, set `provider` to `iframe` and give the `https` address of its player as `url`. A platform shows its own poster and captions, and its player is kept apart from the page: it cannot take the reader away from the documentation.

## Highlights

Each entry of `features` has a `title` (required), a `description` and an `icon`. They are laid out in as many columns as the width allows.

## The image

A cover without a video can show an image beside its introduction. `image` has a `file` (a path in the folder of the configuration) or a `url` (`http` or `https`), an `alt` that says what the image shows (required) and a `caption`. When the cover has a video and an image, the video is shown.

## Sections

`sections` is where the rest of the cover is built: each entry is one part under the highlights, and the cover shows them in the order they are written. Every section has a `type` and may have a `title`, a `text` (one paragraph per line) and its own `css`, `lightCss` and `darkCss`. Each one enters when it reaches the screen.

```json
{
  "title": "My project",
  "align": "start",
  "mediaPosition": "start",
  "fullHeight": true,
  "image": { "file": "cover.png", "alt": "The site open on a phone", "caption": "The site on a phone" },
  "sections": [
    { "type": "text", "title": "Why", "text": "The first paragraph.\nThe second paragraph." },
    { "type": "images", "title": "Screens", "images": [
      { "file": "screens/search.png", "alt": "The search screen", "caption": "Search" },
      { "url": "https://example.com/images/themes.png", "alt": "The list of themes" }
    ] },
    { "type": "video", "title": "A tour", "video": { "file": "tour.mp4", "poster": "tour.jpg", "captions": "tour.vtt" } },
    { "type": "links", "title": "Keep reading", "links": [
      { "label": "Guides", "route": 3, "icon": "FiBook" },
      { "label": "Community", "url": "https://example.com/community", "style": "secondary" }
    ] },
    { "type": "cards", "title": "Where to start", "lightCss": "background: #f1f5f9; padding: 1.5rem; border-radius: 16px;", "cards": [
      { "title": "Install", "description": "One command.", "icon": "FiTerminal", "image": "cards/install.png", "alt": "A terminal", "route": 1 },
      { "title": "Source", "description": "The repository.", "url": "https://github.com/me/my-project" },
      { "title": "Free", "description": "A card that opens nothing." }
    ] }
  ]
}
```

| `type` | What the section holds |
| --- | --- |
| `text` | Only its `title` and its `text` |
| `images` | `images`: up to 12 images, each with `file` or `url`, `alt` (required) and `caption` |
| `video` | `video`: a video with the same keys as the video of the cover |
| `audio` | `audio`: an audio with the same keys as the audio of the cover |
| `links` | `links`: up to 12 links, each with the same keys as a call to action |
| `cards` | `cards`: up to 12 cards, each with `title` (required), `description`, `icon`, `image`, `alt` and, to make the card a link, `route` or `url` with `open` |

The `image` of a card is a file of the folder of the configuration or an address; without `alt` it is treated as decoration. A section with nothing right in it is left out, and the cover says what had the problem. Other containers of the documentation (Markdown, diagrams, code and the rest) join a cover on the same page through the `pages` of the version, which lists the blocks of a page in order.

## Navigation

`navigation` gives the cover a link back and a link forward, with the look of the previous and next buttons of the documentation. Each one opens a page (`route`) or sends the reader to a web address (`url`), so a cover can lead into the documentation, to another cover or to another site. `previous` and `next` have the same keys as a call to action (`label`, `route` or `url`, `open`, `icon`, `css`, `lightCss`, `darkCss`); a navigation has one of them or both.

```json
{
  "navigation": {
    "alignment": "between",
    "placement": "bottom",
    "display": "both",
    "iconSize": "1.2rem",
    "lightCss": "border-top: 1px solid #e2e8f0; padding-top: 1rem;",
    "previous": { "label": "Overview", "route": 2 },
    "next": { "label": "Community", "url": "https://example.com/community", "icon": "FiUsers", "open": "sameTab" }
  }
}
```

| Key | What it does |
| --- | --- |
| `previous`, `next` | The link back and the link forward |
| `alignment` | `left`, `center`, `right` (the default) or `between`, which sends one link to each end |
| `placement` | `top` (above the introduction), `bottom` (under the sections, the default) or `both` |
| `display` | `icon` (the default), `text` or `both` |
| `iconSize` | CSS size of the icons, such as `1.2rem` |
| `css`, `lightCss`, `darkCss` | CSS declarations applied to the navigation |

A link without an `icon` shows the chevron of its side. A link shown as an icon is named by its `label` for assistive technology, and the navigation is named by `homeNavigation` of the language menu.

## Audio

`audio` plays a sound under the calls to action, and a section of type `audio` plays one further down. It has a `file` (a path in the folder of the configuration) or a `url`, a `title` for assistive technology and, as a video, a `provider`: an address of Spotify, SoundCloud, Bandcamp, Deezer or any other platform above is played by its player, and a file by the player of the browser.

## Motion

`motion` is `true`, `false` or an object that says how the cover moves. A section may have a `motion` of its own: it starts from the motion of the cover and changes only what it names, and `false` keeps that section still. The reduced-motion preference of the reader always wins.

```json
{
  "video": { "url": "https://www.youtube.com/watch?v=VIDEO_ID", "title": "A tour of the project" },
  "audio": { "file": "welcome.mp3", "title": "Welcome" },
  "motion": { "effect": "slide", "duration": 0.6, "stagger": 0.12, "distance": 24, "ease": "easeOut", "hoverLift": 4 },
  "sections": [
    { "type": "audio", "title": "Listen", "audio": { "url": "https://open.spotify.com/episode/EPISODE_ID" } },
    { "type": "video", "title": "Another platform", "video": { "url": "https://player.example.com/embed/42", "provider": "iframe" }, "motion": { "effect": "zoom", "once": false } },
    { "type": "text", "title": "Stays still", "motion": false }
  ]
}
```

| Key | What it does |
| --- | --- |
| `enabled` | `false` turns the motion off (default `true`) |
| `effect` | `rise` (the default), `fade`, `slide` or `zoom` |
| `duration` | Seconds an entrance lasts, from 0 to 5 (default 0.45) |
| `delay` | Seconds before the first entrance, from 0 to 5 (default 0) |
| `stagger` | Seconds between one part and the next, from 0 to 1 (default 0.08) |
| `distance` | How far a part travels, from 0 to 200: pixels for `rise` and `slide`, percent of its size for `zoom` (default 12) |
| `ease` | `soft` (the default), `linear`, `easeIn`, `easeOut` or `easeInOut` |
| `once` | `false` makes a section enter every time it reaches the screen (default `true`) |
| `amount` | How much of a section is on the screen when it enters, from 0 to 1 (default 0.15) |
| `hoverLift` | Pixels a call to action lifts under the pointer, from 0 to 20 (default 2) |
| `pressScale` | Size of a call to action while pressed, from 0.5 to 1 (default 0.97) |

## XML

Every text key is a child element or an attribute, each `<action>` is a call to action, `<video>` is the video, `<image>` the image and each `<feature>` is a highlight. Each `<section>` is a section, and holds its `<image>`, `<video>`, `<link>` or `<card>` elements.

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

```xml
<home align="start" mediaPosition="start" fullHeight="true">
  <title>My project</title>
  <image file="cover.png" alt="The site open on a phone" caption="The site on a phone"/>
  <section type="text" title="Why">
    <text>The first paragraph.</text>
  </section>
  <section type="images" title="Screens">
    <image file="screens/search.png" alt="The search screen" caption="Search"/>
  </section>
  <section type="video" title="A tour">
    <video file="tour.mp4" poster="tour.jpg" captions="tour.vtt"/>
  </section>
  <section type="links" title="Keep reading">
    <link label="Guides" route="3" icon="FiBook"/>
  </section>
  <section type="cards" title="Where to start">
    <card title="Install" description="One command." icon="FiTerminal" image="cards/install.png" alt="A terminal" route="1"/>
  </section>
</home>
```

```xml
<home>
  <navigation alignment="between" placement="bottom" display="both" iconSize="1.2rem">
    <previous label="Overview" route="2"/>
    <next label="Community" url="https://example.com/community" icon="FiUsers" open="sameTab"/>
  </navigation>
</home>
```

In XML, `<audio>` is the audio, `provider` is an attribute of `<video>` and of `<audio>`, and a `<motion>` element with attributes says how the cover or a `<section>` moves; `motion="false"` still turns it off.

```xml
<home>
  <video url="https://www.youtube.com/watch?v=VIDEO_ID" title="A tour of the project"/>
  <audio file="welcome.mp3" title="Welcome"/>
  <motion effect="slide" duration="0.6" stagger="0.12" distance="24" ease="easeOut" hoverLift="4"/>
  <section type="video" title="Another platform">
    <video url="https://player.example.com/embed/42" provider="iframe"/>
    <motion effect="zoom" once="false"/>
  </section>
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

## Text files and several files

A `.txt` file has one `key = value` on each line. A dot in the name puts a key inside another, `#` and `;` start a comment, and a list or an object is a JSON value written on one line:

`home.txt`

```txt
# The texts of the cover and the room at its sides.
title = My project
subtitle = What it does
command = npm install my-project
sideMargin.min = 24
sideMargin.max = 112
sideMargin.fluid = 6
actions = [{"label":"Open the guide","route":1}]
```

An `.ini` file is the same with sections: the keys after a `[name]` line go inside `name`.

`home.ini`

```ini
title = My project
subtitle = What it does
command = npm install my-project
actions = [{"label":"Open the guide","route":1}]

[sideMargin]
min = 24
max = 112
fluid = 6
```

Any of these files can name others in `extends`, to keep in one place what several configurations repeat. The files are joined in the order they are named, lists one after the other, and the keys of the configuration itself are applied last. A path written inside a joined file starts at the folder of the configuration the route names. The files below give the same result as the ones above:

`home.json`

```json
{
  "extends": "shared/look.ini",
  "title": "My project",
  "subtitle": "What it does",
  "command": "npm install my-project",
  "actions": [
    {
      "label": "Open the guide",
      "route": 1
    }
  ]
}
```

`shared/look.ini`

```ini
[sideMargin]
min = 24
max = 112
fluid = 6
```

The formats a named file can have, the limits and what happens when a file cannot be used are in [A configuration in several files](configuration.md).

The texts of the container (`homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`, `homeAudio`, `homeNavigation`) are in the language menu, like every other text of the viewer.

> Version: 0.0.18
