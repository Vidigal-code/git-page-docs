# Container options

Everything a page shows is in a container: a text, an HTML page, a video, an audio, a PDF, a diagram, a program, files to download, links or a cover. This page has what a container can be told whatever it shows; each type also has a guide of its own.

## Actions above a container

Above its content, a container has what can be done with it: copy its text, download it, open it on a page of its own and show it over the whole screen. Each container has the ones it can do. A Markdown page, a program and a diagram have the four; the others have the last two. `site.containerActions` in `gitpagedocs/config.json` sets them for every container:

```json
{
  "site": {
    "containerActions": {
      "alignment": "right",
      "controls": {
        "copy": true,
        "download": true,
        "openAlone": true,
        "fullscreen": true
      },
      "icons": {
        "copy": "FiCopy",
        "copied": "FiCheck",
        "download": "FiDownload",
        "openAlone": "FiExternalLink",
        "fullscreen": "MdFullscreen"
      },
      "iconSize": "1.2rem"
    }
  }
}
```

`actions` on a route sets them for the container of that route. Every route collection accepts it: `routesMd`, `routesSourceViewer`, `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesMmd`, `routesCode`, `routesDownloads`, `routesHome`, `routesLinks`, `routes`. This route puts its actions at the left, leaves the download out and draws the copy with another icon:

```json
{
  "id": 2,
  "path": {
    "en": "gitpagedocs/docs/versions/<version>/en/md/project-overview.md"
  },
  "actions": {
    "alignment": "left",
    "controls": {
      "download": false
    },
    "icons": {
      "copy": "FiClipboard"
    }
  }
}
```

| Option | Values and behavior |
| --- | --- |
| `alignment` | `left`, `center` or `right`; default `right`. |
| `controls.copy`, `controls.download`, `controls.openAlone`, `controls.fullscreen` | `true` or `false`; all `true`. `false` leaves that one out. Without `download`, a diagram does not offer its SVG file either. |
| `icons.copy`, `icons.copied`, `icons.download`, `icons.openAlone`, `icons.fullscreen` | The React Icons tags they are drawn with. `copied` takes the place of `copy` for a moment, once the text was copied. |
| `iconSize` | A CSS size, such as `20px`; default `1.2rem`. |

An option of the route wins over the same option of the site, one option at a time, and a value that is not accepted counts as left out. The reading mode follows the same options, besides `site.focusMode`. `fullscreenEnabled` on a route also turns the whole screen on or off: it is on, except for a cover, a links container and a PDF, which have it only where their route says `fullscreenEnabled: true`. A PDF keeps its download and its new tab in `site.pdf` and in the `pdf` of its route.

## Buttons of your own on a container

A container can have buttons its author makes. Each leads to a page of the documentation, to a point of a page or to an address, or shows the page of an address right there. They are the `buttons` of a route, of any type:

```json
{
  "id": 2,
  "path": {
    "en": "gitpagedocs/docs/versions/<version>/en/md/project-overview.md"
  },
  "buttons": {
    "alignment": "center",
    "items": [
      {
        "label": "Getting started",
        "icon": "FiArrowRight",
        "iconPosition": "end",
        "route": 1
      },
      {
        "label": "Publish",
        "icon": "FiUploadCloud",
        "style": "secondary",
        "route": 1,
        "anchor": "read-and-publish"
      },
      {
        "label": "Reference",
        "icon": "FiBook",
        "style": "secondary",
        "url": "https://example.com/reference",
        "open": "inPage"
      }
    ]
  }
}
```

| Option of a button | Values and behavior |
| --- | --- |
| `label` | The text: one for every language, or one for each, as `{ "en": "Open", "pt": "Abrir" }`. |
| `icon` / `iconPosition` | A React Icons tag, and the side of the text it stands at: `start` (the default) or `end`. A button has a text, an icon or both; one with an icon alone is named by where it leads. |
| `style` | `primary` (the default) or `secondary`. |
| `route` | The id of a page of the documentation. It wins over `url`. |
| `anchor` | The id of a heading of that page, or of the page the button is on when it has no `route`. One for every language, or one for each. |
| `url` | An address of the web, `mailto:`, `tel:` or a path of the site. One for every language, or one for each. |
| `open` | `direct` goes there without loading the site again, the default for a page and for a point. `sameTab` loads the address in the tab. `newTab` opens another tab, the default for an address. `inPage` shows the page of a `url` under the buttons, and hides it when the button is pressed again. |
| `enabled` | `false` keeps the button written and leaves it out of the page. |

`site.containerButtons` says where the buttons of every container stand. A route says it for its own with the same options inside `buttons`:

```json
{
  "site": {
    "containerButtons": {
      "enabled": true,
      "alignment": "center",
      "placement": "bottom"
    }
  }
}
```

| Option | Values and behavior |
| --- | --- |
| `enabled` | `true` (the default), or `false` to show none and keep them written. |
| `alignment` | `left`, `center` (the default) or `right`. |
| `placement` | `top`, `bottom` (the default) or `both`: above what the container shows, under it, or in both places. |

A button with nothing to open, or with an address of another kind, such as `javascript:`, is left out, and the console of the browser says which one it was and why. The id of a page that does not exist opens the first page. The buttons go on to another line where there is no room for them, and the JSON context lists where they lead among the links of the page.

## What each container takes

These options go in the route of a container. An option every route shares is written once, in `routeDefaults` of the version configuration.

| Option of a route | Containers that take it | What it sets |
| --- | --- | --- |
| `actions`, `buttons` | Every one | What is done with the container, and the buttons of its author, as above |
| `backToTop` | Every one | A button at its end that returns to the top of a long page; see Back to top at the end of a container, in Configuration |
| `title`, `description` | Every one but the cover, which shows the title when its own file has none | The two texts of the container, one for each language. `titleIsVisible`, `titlePosition` and `titleCss` set whether the title is shown, its side and its style; the description has the same three. A `font-size` written there is at most 14% of the width of the window, so the words stay whole on a phone |
| `layout` | Every one but the cover and the source browser | Where the `title` and the `description` stand: `placement` is `outside` or `inside` the frame, and `position` is `before` or `after` the content. The ones of a Markdown page are always `outside` |
| `marginTop`, `marginBottom` | Every one | The room above and under the container, as a CSS size |
| `fullscreenEnabled` | Every one but the source browser | Whether it can take the whole screen; `false` for a cover, for links and for a PDF until the route says `true` |
| `pagination` | Every one but the source browser | Several files shown one at a time; see Paginated containers |
| `container` | Markdown and HTML | The height: `"full"` for all of it, or a number of pixels with a scroll of its own |
| `browseAll` | Markdown, HTML, video, audio and PDF | Buttons that go through every page of the same type without leaving this one |
| `blockLink` | HTML | `true`, the default, opens its links in another tab; `false`, in the same place |
| `editable` | Diagrams and programs | Whether the reader can edit what is shown |
| `runner` | Programs | How the program runs; see Code container |
| `audio.tracks` | Markdown, HTML and video | The background music of the page |
| `markdownMarkers`, `routeGuideTags` | Markdown | See Markdown markers and Configure the document guide |

> Version: 0.0.23
