# Configuration

Runtime configuration lives in `gitpagedocs/config.json`. UI text lives next to it, one file per language.

## A configuration in several files (`extends`)

Any configuration file can name other files in `extends`, so that a large file becomes several small ones: `gitpagedocs/config.json`, the `config.json` of a version, a language file in `langs/`, `gitpagelayouts/config.json` and the configuration file of a container, the one the `path` of an item of `routesHome`, `routesLinks`, `routesDownloads`, `routesCode` or `routesMmd` names.

```json
{
  "extends": ["config/site.json", "config/links.xml", "config/names.txt", "config/versions.ts"],
  "site": { "docsVersion": "1.0.0" }
}
```

```txt
# config/names.txt
site.name = My project
site.headerName = My project docs
```

```xml
<!-- config/links.xml -->
<config>
  <site>
    <projectLink>https://github.com/me/project</projectLink>
  </site>
</config>
```

- `extends` takes one path or a list of paths, relative to the file that names them. A named file can name others, up to 4 levels and 128 files.
- Formats: `.json`, `.xml`, `.js`, `.mjs`, `.ts`, `.txt` and `.ini`. An `.ini` file is a `.txt` one with sections: the keys after `[site.footer]` go inside `site.footer`, and `[]` goes back to the top. Script files are read as data (`export default { ... }`) and never executed. A `.txt` file has one `key.path = value` per line; `#` and `;` start a comment. In XML the root element can have any name, an element with only text is a value, and a list is a sequence of `<item>`.
- Every configuration file accepts these formats, not only the parts: the main file (`gitpagedocs/config.json`, `.js`, `.ts`, `.xml`, `.txt` or `.ini`, looked for in this order), a version configuration, a language bundle, the layouts index and its templates. For a file the configuration names by its path, the extension of that path tells the format. The keys are the same camelCase ones in every format.
- A language file can also name another language by its code, to start from its texts and write only the ones that change: `{ "extends": "en", "langmenu": { "backToTop": "Top" } }`. That language is read from the file `site.languages` gives it, or from `langs/<language>.json`, in any format, even when it is turned off or not registered. A code and a path can stand in the same list, and a language can extend one that extends another.
- The configuration file of a container is joined in the same way, and its guide shows it in several files. An `.xml` file of a container, the configuration or one it names, is written with the elements of that container and names each file in an `<extends>` element; a diagram has no XML of its own, so an `.xml` file it names follows the rule above. A path written inside a joined file, as the `file` of a download, starts at the folder of the configuration the route names.
- The files are joined in the order they are named: objects are joined key by key, lists are put one after the other, and for any other value the later file wins. The keys of the file that has `extends` are applied last.
- A file must be inside the folder of the configuration that names it: no `..`, no absolute path and no web address.
- When a file is missing, cannot be parsed or leads back to itself, the site shows a page that names the file instead of rendering half of the documentation; the build of your own site stops with the same message. A language file with that problem is skipped, broken layouts give way to the official ones, and a container shows the message in the place of its content.
- A file without `extends` is read exactly as before.

## Languages (`site.languages` + `langs/`)

- `site.languages` in `gitpagedocs/config.json` switches each language on (`true`) or off (`false`), in menu order: `{ "languages": { "en": true, "pt": true, "es": false } }`. A language set to `false` disappears from the language selector and its strings are not loaded, even when its docs exist.
- `gitpagedocs/langs/<lang>.json` holds that language's strings: `langmenu` (header, search, source viewer, audio player, AI chat and docs-access labels) and `translations` (`notFound`, `navigation`, `footer`).
- To add a language, create `langs/<lang>.json` and add `"<lang>": true` to `site.languages`.
- A language can start from another one instead of repeating every text: `langs/pt-BR.json` with `{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }` has every text of `pt` and replaces the ones it writes. The rules are in the section above.
- Older `config.json` files that still inline `site.langmenu` / `translations` keep working; when both exist, the `langs/` files win and any missing key is backfilled from the current release.

## `site` section

Important keys:

- `name`
- `defaultLanguage`
- `docsVersion`
- `rendering`
- `hideThemeSelector`: hide the theme selector and keep the configured theme family; supported light/dark switching remains available
- `defaultTheme`
- `defaultThemeMode`
- `projectLink`

## Document navigation position

Configure the document-footer group in `gitpagedocs/config.json`:

```json
{ "site": { "documentNavigation": { "position": "center" } } }
```

`position` accepts `left`, `center` or `right`; the default is `center`. Omitted or invalid values use that default. Previous, Next and Back to top stay together in this order, with the same alignment on desktop and mobile. This setting positions the group; `site.backToTop` still determines whether the top arrow is visible. It does not reposition the introduction-guide arrow.

Since 0.0.29, the group sits inside the Markdown container after its content, with 8px of separation in normal flow so text, tables and code remain unobstructed. Icon buttons share the copy/download styling: 36 × 36 CSS pixels on desktop and 44 × 44 on touch screens and on screens up to 640px wide, with 6px between buttons; text labels can expand the buttons. Pages with multiple Markdown blocks place the group in the last visible Markdown block. If no Markdown is visible, the controls remain after the page content instead of disappearing.

## Back to top on long pages

The back-to-top arrow on documentation pages and `/introduction-guide` is controlled by `site.backToTop` in `gitpagedocs/config.json`:

```json
{ "site": { "backToTop": { "enabled": true, "minPageHeightViewports": 3 } } }
```

The default enables the arrow only on a scrollable page whose total height is at least three viewport heights. Set `enabled: false` to hide it. `minPageHeightViewports` accepts a finite number greater than `1`; omitted or invalid values use `3`. For example, `4` requires a page at least four viewport heights tall. The threshold measures total page height, not distance already scrolled. The same setting controls documentation pages and the introduction guide.

## Back to top at the end of a container

A long page can also offer the way back to its top at the end of a container: beside the pagination of that container when it has one, or alone in the same place. This button is separate from the page arrow of `site.backToTop` and is off by default. `site.containerBackToTop` in `gitpagedocs/config.json` holds its options for every container:

```json
{
  "site": {
    "containerBackToTop": {
      "enabled": false,
      "minPageHeightViewports": 3,
      "alignment": "right",
      "display": "icon",
      "icon": "FiArrowUp",
      "iconSize": "20px"
    }
  }
}
```

Set `enabled` to `true` there to offer the button in every container, or leave it off and turn it on only where a page needs it, with `backToTop` on the route of that container. Every route collection accepts it: `routesMd`, `routesSourceViewer`, `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesMmd`, `routesCode`, `routesDownloads`, `routesHome`, `routesLinks`, `routes`. This PDF route turns it on and draws it as text:

```json
{
  "id": 55,
  "pdf": {
    "pathPdf": {
      "en": "gitpagedocs/docs/versions/<version>/en/pdfs/reference.pdf"
    }
  },
  "backToTop": {
    "enabled": true,
    "display": "text"
  }
}
```

| Option | Values and behavior |
| --- | --- |
| `enabled` | `true` or `false`; default `false`. |
| `minPageHeightViewports` | How many screens tall the page must be for the button to appear: a finite number greater than `1`; default `3`. It measures the whole page, not the distance already scrolled. |
| `alignment` | `left`, `center` or `right`; default `right`. Used when the button is alone; beside a pagination, both follow the alignment of that pagination. |
| `display` | `icon` or `text`; default `icon`. The text and the accessible name are the `backToTop` entry of `langmenu` in the language file. |
| `icon` / `iconSize` | A React Icons tag and a CSS size; defaults `FiArrowUp` and `20px`. The color follows the active theme. |

An option of the route wins over the same option of the site, one option at a time. An option left out, or written with a value that is not accepted, uses the next one, down to the defaults above. To turn the button on in every route of a version at once, write `backToTop` inside `routeDefaults` of that version configuration. A route that writes its own `backToTop` uses it in place of the whole one of `routeDefaults`, so it repeats there what it keeps of it.

The button returns to the top of the page and moves the keyboard focus there, without animation for a reader who asked for reduced motion. In a paginated container it closes the row of the pagination controls, on a wide and on a narrow screen, and takes a line of its own only when a control drawn as text is too wide to leave it room. The options of the route that owns the container apply to every file it shows. When the pagination is only above the content (`placement: "top"`), the button keeps its place at the end. A container in fullscreen does not show it, since the page is not what scrolls there.

The keys are the same in every configuration format (`.json`, `.js`, `.ts`, `.xml`, `.txt` and `.ini`). In an `.ini` file:

```ini
[site.containerBackToTop]
enabled = true
minPageHeightViewports = 4
alignment = center
display = text
```

The paginated containers example (page 50) turns it on in its PDF container.

## Layout source keys

- `layoutsConfigPathOfficial`
- `layoutsConfigPathOfficialUrl`
- `layoutsConfigPathTemplatesOfficial`
- `layoutsConfigPath`
- `layoutsConfigPathTemplates`

Behavior:

- The layouts of the project (`gitpagelayouts/` or the folder named in `gitpagedocsconfig`) are shown before the official ones.
- If `layoutsConfigPathOfficial=true`, a project without layouts of its own shows the official ones.
- If `layoutsConfigPathOfficial=false`, `layoutsConfigPath` is read before `gitpagelayouts/`.
- When a file of the project's layouts is missing or broken, the official layouts are shown and a message names the file.

## Language, theme, focus, quick navigation, PDF and document controls

In `gitpagedocs/config.json`, these `site.icons` entries configure the language selector, theme selector, focus, Ctrl+K navigation, PDF actions and document-footer navigation. All nine controls use React Icons by default:

```json
{
  "site": {
    "icons": {
      "languageSelector": {
        "reactIcon": true, "tag": "SiGoogletranslate", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "themeSelector": {
        "reactIcon": true, "tag": "LuPencil", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "versionSelector": {
        "reactIcon": true, "tag": "LuGitBranch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "focusMode": {
        "reactIcon": true, "tag": "LuScanEye", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "quickNavigation": {
        "reactIcon": true, "tag": "LuSearch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfDownload": {
        "reactIcon": true, "tag": "LuDownload", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfOpenInNewTab": {
        "reactIcon": true, "tag": "LuExternalLink", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentPrevious": {
        "reactIcon": true, "tag": "LuChevronLeft", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentNext": {
        "reactIcon": true, "tag": "LuChevronRight", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      }
    }
  }
}
```

Each control is independent: `reactIcon: true` shows its icon (the default); `false` displays text. Customize `tag`, `size`, `colorDark` and `colorLight` per control; `currentColor` follows the active theme. Icon controls keep their accessible names, and selectors keep their menus. The Ctrl+K shortcut remains available. `site.focusMode.enabled` still enables focus mode; `site.icons.focusMode` only changes the button's appearance. `site.icons.pdfDownload` and `site.icons.pdfOpenInNewTab` independently select text or icons; the corresponding `site.pdf` and route `pdf` flags control whether each action is available.

Compact configs may move shared values into `site.icons.defaults`; omitted fields inherit those defaults. Set `reactIcon: false` on a specific entry to override the default icon presentation with text.

## `versionControl` section

`site.icons.versionSelector` uses `LuGitBranch` by default. Set `reactIcon: false` to display the selected version as text; `true` displays its icon. Customize the same `tag`, `size`, `colorDark` and `colorLight` fields. The selector appears only when more than one documentation version is available, retains the localized accessible name of the selector and shows the selected version in its tooltip.

`versionControl.versions` defines:

- `id`
- `path`
- optional metadata links (`projectLink`, `branch`, `release`, `commit`)
- optional source viewer metadata (`sourceViewer`, `sourceViewerPath`)

### Named repository links

Each version entry can define `branch`, `release` and `commit` as arrays of `{ "name": "Display name", "url": "https://..." }`. Add as many links as needed to each category. `name` is the displayed text, including Unicode characters and accents, and the configured order is preserved. `projectLink` remains a single repository URL.

Merge the following historical `0.0.16` entry into `versionControl.versions` in `gitpagedocs/config.json`; retain your other versions and fields. The release and commit URLs refer to published project history. `develop` is only an example: replace `YOUR_OWNER`/`YOUR_REPOSITORY` and create or select that branch in your own repository before using its URL.

```json
{
  "id": "0.0.16",
  "path": "gitpagedocs/docs/versions/0.0.16/config.json",
  "branch": [
    {
      "name": "main",
      "url": "https://github.com/Vidigal-code/git-page-docs/tree/main"
    },
    {
      "name": "develop (example)",
      "url": "https://github.com/YOUR_OWNER/YOUR_REPOSITORY/tree/develop"
    }
  ],
  "release": [
    {
      "name": "v0.0.16",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.16"
    },
    {
      "name": "v0.0.15",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.15"
    }
  ],
  "commit": [
    {
      "name": "Guide • cd34292",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/cd342928a6650a664d27d68a0c7184557a9291fd"
    },
    {
      "name": "Filesystem • db0d756",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/db0d75677b81e965c03f8c6d9b4881fb1b7d96fa"
    }
  ]
}
```

An empty array hides that category. Legacy single URL strings still work, such as `"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"`; they use the translated category label. Named entries keep the author's label when the interface language changes. Leading/trailing whitespace is trimmed; blank names/URLs and malformed entries are ignored. Exact duplicate links within a category are shown once, preserving the first occurrence.

Use HTTP(S) URLs, preferably absolute URLs for external repositories. Safe relative links remain supported and resolve against the viewer's current page URL, not the Git repository root. Unsupported schemes such as `javascript:` or `data:` are omitted. Link validation does not check whether a branch, release or commit exists; keep those destinations current.

The version-links button opens a responsive dialog for the active documentation version, grouped into Branch, Release and Commit. Empty groups are omitted; when all three groups are empty there is no links button. Long lists scroll inside the dialog, and colors, borders and surfaces follow the selected theme. Use Tab/Shift+Tab and Enter to navigate links, or Escape/the close button to dismiss the dialog. Links are native anchors that open a new tab with `noopener noreferrer`; they do not change the selected documentation version. Configure the trigger's icon or image (reactIcon: false uses a configured image; without one, the icon remains) through `site.icons.versionLinks`, using the same appearance fields as the other header controls.

## Navigation

- `routes`: markdown paths per language (legacy)
- `menusHeader`: hierarchical menu model
- `translations`: UI labels

## Authorization (version config)

- `auth`: global authorization runtime settings for that version
- `auth.accessKeys`: key map used by `authorization.accessKeyId`
- `auth.rolesStorageKey`: localStorage key for role bootstrap
- `auth.providers`: provider adapters (`authjs`, `clerk`, `firebase`, `jwt`)

## Content types (version config)

Version configs support multiple content types:

- `routesMd`: Markdown routes with optional `title`, `description` (centered via `titlePosition`, `descriptionPosition`)
- `routesSourceViewer`: Source viewer containers with `sourceViewer: true` and `sourceViewerPath`
- `routesHtml`: HTML page paths per language
- `routesVideo`: Video config with `video.videoType` (youtube, vimeo, mp4, etc.) and `video.pathVideo`
- `routesAudio`: Audio config with `audio.audioType` (youtube, mp3, etc.) and `audio.pathAudio`
- `routesPdf`: PDF config with `pdf.pathPdf` per language; see PDF documents.
- `authorization` (md/html/video): route guard by access key, roles, and external auth
- `menusHeaderMd`, `menusHeaderSourceViewer`, `menusHeaderHtml`, `menusHeaderVideo`, `menusHeaderAudio`, `menusHeaderPdf`: menus per type
- `hierarchyPage`: container order on page `{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }`
- `hierarchyMenu`: menu section order `{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }`

Each route can include `title`, `description` (per language), `titleCss`, `titlePosition: "center"`, `descriptionPosition: "center"`, `titleIsVisible`, `descriptionIsVisible`.

Settings every route shares are written once in `routeDefaults` at the top of the version config; each route keeps only its own values, and a value written on a route wins over `routeDefaults`.

Header icons live in `site.icons`: `defaults` holds what all icons share (`reactIcon`, `colorDark`, `colorLight`, `size`, `imgDark`, `imgLight`, `imgWidth`, `imgHeight`) and each icon entry sets its `tag` plus any difference (`null` removes a field). The flat keys of earlier releases (`IconNavMenuOpenReactIconesTag`, …) are no longer read.

## Route-level variables (blockLink, container, url, browseAll)

Per-route options for `routesMd`, `routesHtml`, `routesVideo`, and `routesAudio`:

- **`blockLink`** (default: true) – For HTML: if true, links open in a new tab (`target="_blank"`); if false, links open in the same context.
- **`container`** – `"full"` = auto-extend height; number (e.g. `500`) = fixed height in px with overflow auto. Applies to md, html, video, and audio containers.
- **`url`** – For `routesHtml` only: `Record<LanguageCode, string>` with external URLs. When set, the iframe uses `src={url}` instead of local HTML via `srcDoc`. Routes with `url` do not generate local HTML files.
- **`browseAll`** (default: false) – If true, the container shows Previous/Next buttons to browse all items of that type without changing the page.

## Content types: path vs url (HTML)

- **Markdown (`routesMd`)**: always uses `path` pointing to local `.md` files.
- **HTML (`routesHtml`)**: uses `path` for local HTML files (no `.html` extension in config) or `url` for external URLs. When `url` is set, the iframe loads the external page; no local file is generated. The page is shown whole and works as it does on its own (scripts, forms, dialogs and downloads), which suits an API console such as Swagger running on your own server. Only `http` and `https` addresses are framed. The site of the page decides whether it may be framed: one that sends `X-Frame-Options` or a `frame-ancestors` policy (GitHub does) stays blank, so a link under the frame always opens the page in a new tab. The frame is as tall as the screen unless the route sets `container`. Opened on its own (`only=html`), an HTML page, inline or of another address, takes the whole screen whatever `container` says, without the card and the link around it. The HTML of the documentation of the site itself runs with the site; a published site that reads its own repository by its address (`/OWNER/REPOSITORY`) treats it the same way, because the build records the repository and the commit it is made from, and the site reads that repository at that commit. In the device toolbar of recent versions of Chrome (159 does it, 148 does not), a framed page that runs apart from the documentation (a page of another site, or HTML of a repository the site only visits) is drawn smaller than its frame when the device pixel ratio chosen in the toolbar is higher than the one of the screen, because the toolbar gives that page a viewport reduced in the same proportion. It is an effect of the toolbar, not of the page: with the pixel ratio of the screen (1 on a screen at 100%) the frame is filled.

```json
{
  "routesHtml": [
    { "id": 94, "url": { "en": "https://api.example.com/swagger/", "pt": "https://api.example.com/swagger/" }, "fullscreenEnabled": true }
  ]
}
```

- **Video (`routesVideo`)**: uses `video.pathVideo` and `video.videoType` (youtube, vimeo, mp4, etc.).
- **Audio (`routesAudio`)**: uses `audio.pathAudio` and `audio.audioType` (youtube, mp3, etc.). No autoplay by default.

## Environment variables

- `GITPAGEDOCS_REPOSITORY_SEARCH`: `true` makes the home the search of repositories and `false` the documentation; left out, a GitHub Pages build searches repositories and any other build opens the documentation
- `GITHUB_ACTIONS`: enables GitHub Pages specific runtime behavior

## Site behavior and defaults

| Key | Default / purpose |
| --- | --- |
| `activeNavigation` | true; quick-navigation control and Ctrl+K shortcut |
| `focusMode` | Master switch (true) and independent copy, download, section and document controls; see Focus mode |
| `pdf` | PDF master switch, preview, download and new-tab defaults; all true |
| `containerPagination` | Enabled; bottom/right, four icon controls and count; see Paginated containers |
| `containerMode` | Set `defaultMode` to `classic` (default) or `modern` to remove only outer content borders. With `enabled: true`, readers can use the menu or `?containerMode=modern` and `?containerMode=classic`. Set `enabled: false` to lock the default. Customize `site.icons.containerModeSelector` and the language keys `containerModeSelector`, `containerModeClassic` and `containerModeModern`. |
| `containerBackToTop` | Off; a button at the end of a container that returns to the top of a long page; see Back to top at the end of a container |
| `markdownMarkers` | Enabled; theme colors for highlighted targets and their index links; see Markdown markers |
| `nestedMenusEnabled` | true; recursive menu tree, or flat destinations when false |
| `routeGuide` | true; breadcrumbs, overridable by version defaults and individual Markdown routes |
| `accessibility` | Enabled by default; narration settings are explained in Accessibility |
| `hideThemeSelector` | false; true fixes the defaultTheme family and hides its selector, while supported light/dark modes remain available |
| `footerEnabled` | true; show the footer |
| `footerLinkName / footerLinkUrl` | Footer link label and destination |
| `footerDateMode / footerDateCustom` | browser, year or custom; custom uses the configured text |
| `headerName / iconPath` | Header brand and site icon path |
| `audioPlayerEnabled` | true; background audio controls |
| `audioAutoPlayOnLoad` | false; autoplay remains subject to browser policy |
| `audioLoopEnabled / audioSequentialPlayback` | false; loop current track / advance native tracks |
| `audioAllowUserChoice` | Allow track selection when a playlist has multiple entries |
| `audioTracks` | Track objects: url, type and localized title |
| `audioPopoverHideSource / audioPopoverShowMinutes` | false / true; source label and native-track duration |
| `audioPopoverSourceCustomLabel` | Optional localized source label |
| `mediaExclusivePlayback` | true; only one audible source among narration, radio, audio and video |
| `aiChatEnabled / aiChatAutoLockSeconds` | true / 10; show the chat and lock after inactivity (0 disables the timer) |
| `aiChatEraseOnLock` | true; the idle time erases the conversations, the keys and the password; the padlock only locks |
| `aiChatServer` | Server of the site that answers the chat: url, model, tokenEndpoint, tokenStorageKey and loginUrl |
| `docsAccess` | enabled and publicKey configure the documentation gate; public files remain public |
| `routeGuideBrandPositionDefault / routeGuideBrandContainerTopDefault` | center / false; heading-outline layout, distinct from breadcrumbs |
| `routeGuideBrandAlignmentDefault` | Not set; `left`, `center` or `right` aligns the entries of every heading outline at every screen width. Left out, they are centered when the position is `center` and on screens up to 1024 CSS pixels wide, and at the left otherwise |
| `tocScrollMaxHeightDesktop` | min(65vh, 400px); configured outline scroll limit. Since 0.0.25, side guides on screens wider than 1024 CSS pixels use the available viewport height instead; other layouts keep their previous sizing rules |
| `tocScrollMaxHeightMobile` | min(45vh, 280px); mobile outline scroll limit, unchanged by the desktop side-guide rule |

## Adding a version or document

Create a version directory and its config, then register it in `versionControl.versions` with `id` and `path`. Add a `routesMd` entry with a unique page ID and localized paths; add matching menu destinations. Keep `routeDefaults` for values shared by all routes; explicit route fields win. See Navigation for recursive menus and `routeGuide` overrides.

Display settings are public configuration. Never store provider credentials or private keys in site JSON. The examples in Authorized routes demonstrate client-side controls, not server-side protection of downloadable files.

The `quickNavigation` entry controls the Ctrl+K button's icon/text appearance. The keyboard shortcut and search panel remain available.

> Version: 0.0.39
