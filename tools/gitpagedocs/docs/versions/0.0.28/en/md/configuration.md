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
- `headerControls`: leave any control out of the header, each by its name, while it keeps what it does
- `defaultTheme`
- `defaultThemeMode`
- `projectLink`

## Document navigation position

Configure the document-footer group in `gitpagedocs/config.json`:

```json
{ "site": { "documentNavigation": { "enabled": true, "position": "center", "display": "icon" } } }
```

`position` accepts `left`, `center` or `right`; the default is `center`. Omitted or invalid values use that default. Previous, Next and Back to top stay together in this order, with the same alignment on desktop and mobile. This setting positions the group; `site.backToTop` still determines whether the top arrow is visible. It does not reposition the introduction-guide arrow.

`enabled: false` leaves Previous and Next out, and Back to top keeps its place. `display` draws the two as an `icon` (the default) or as `text`; the icons are `site.icons.documentPrevious` and `site.icons.documentNext`, and the text is the one of the language. `mode` chooses the documents they go through; see Paginated containers.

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
- **`container`** – `"full"` = auto-extend height; number (e.g. `500`) = fixed height in px with overflow auto. Applies to Markdown and HTML containers.
- **`url`** – For `routesHtml` only: `Record<LanguageCode, string>` with external URLs. When set, the iframe uses `src={url}` instead of local HTML via `srcDoc`. Routes with `url` do not generate local HTML files.
- **`browseAll`** (default: false) – If true, the container shows Previous/Next buttons to browse all items of that type without changing the page.

Container options lists every option of a route with the containers that take it, and the buttons and the actions a container has.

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
| `containerMode` | `allowedModes` lists the styles the site allows: `classic`, the cards of the theme, and `modern`, a flat page whose whole look is set under `modern`; see Modern container style below. A site that allows both starts with `defaultMode` (`classic` by default), and with `enabled: true` readers choose with the style control or with `?containerMode=modern` and `?containerMode=classic`; set `enabled: false` to lock the default. A site that allows one style, `["classic"]` or `["modern"]`, is always drawn in it: no style control is drawn and an address changes nothing. Customize `site.icons.containerModeSelector` and the language keys `containerModeSelector`, `containerModeClassic` and `containerModeModern`. |
| `jsonContext` | The whole documentation of each language in one JSON file, written with the site and shown when an address asks for it with `?jsoncontext=<file name>` or when the button of the header opens it; see JSON context below. `enabled`, `fileName`, `siteAddress`, `versions`, `indent`, `maxFileCharacters`, `view`, `include` and `contentTypes` set what it carries |
| `containerBackToTop` | Off; a button at the end of a container that returns to the top of a long page; see Back to top at the end of a container |
| `containerActions` | At the right, all four; what is done with a container: copy, download, open on its own and full screen, with their icons; see Container options |
| `containerButtons` | Centered, under the content; where the buttons an author puts on a container stand; see Container options |
| `documentNavigation` | Shown at the center, as icons; Previous and Next: `enabled`, `position`, `display` and `mode`; see Document navigation position |
| `markdownMarkers` | Enabled; theme colors for highlighted targets and their index links; see Markdown markers |
| `nestedMenusEnabled` | true; recursive menu tree, or flat destinations when false |
| `routeGuide` | true; breadcrumbs, overridable by version defaults and individual Markdown routes |
| `accessibility` | Enabled by default; narration settings are explained in Accessibility |
| `hideThemeSelector` | false; true fixes the defaultTheme family and hides its selector, while supported light/dark modes remain available |
| `headerControls` | Every control is drawn; `false` leaves one out of the header, on every screen: `projectLink`, `versionLinks`, `info`, `preview`, `jsonContext`, `audioPlayer`, `quickNavigation`, `versionSelector`, `languageSelector`, `containerModeSelector`, `themeSelector` and `themeModeToggle`. A control that is left out keeps what it does: Ctrl+K still opens the quick navigation, an address still names the version, the language, the theme, its mode and the container style, and `?jsoncontext=` still shows the JSON context. Only the background music, which nothing else plays, stops with its button. The focus mode is turned off with `focusMode.enabled` |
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

## Modern container style

The Modern style draws the same documentation as a flat page: one surface for the page, the header and the menu, fine lines instead of boxes, a reading column with larger headings and a heading outline marked by a line at its side. What is read keeps the width and the place the Classic style gives it, and the menu opens over the page as it does there, so changing the style moves nothing. Nothing of the Classic style changes. Choose the style a site starts with in `site.containerMode.defaultMode`, let readers choose it, or allow one style alone with `site.containerMode.allowedModes` (see `containerMode` above).

Every measure, color and switch of the Modern style is a setting under `site.containerMode.modern`, in one group for each part of the page. A setting that is left out keeps what it starts as, so a site writes only what it changes:

```json
{
  "site": {
    "containerMode": {
      "defaultMode": "modern",
      "modern": {
        "header": {
          "shadow": "none",
          "borderWidth": "1px"
        },
        "menu": {
          "width": "280px",
          "itemActiveColor": "var(--secondary)"
        },
        "heading": {
          "h1Size": "2.25rem"
        }
      }
    }
  }
}
```

| Group | What it draws |
| --- | --- |
| `page` | The page behind everything, its typeface, and the width, the text size and the line height of what is read. `contentPadding` is the room around the content on screens wider than 1024 CSS pixels. `contentMaxWidth` and `contentPadding` start as the Classic style has them |
| `header` | The bar at the top: its surface, the line under it, its shadow, its padding and `blur`, which blurs what scrolls behind it (`0px` draws no blur). It is as wide as `page.contentMaxWidth` says, and at least 960 CSS pixels where the window has them, so its controls stay in one row |
| `control` | The buttons of the header, of the menu and of a content (copy, download, fullscreen). `radius` rounds every button and field of the site |
| `menu` | The menu and its entries, with `itemGap` between them. The menu opens over the page, as in the Classic style; `docked: true` keeps it beside the page on screens wider than 1024 CSS pixels, which moves what is read to the side, and `openOnLoad` shows a docked menu when the page loads |
| `container` | What a content is read on: surface, border, rounding, shadow and padding |
| `surface` | The cards of downloads, links and covers, the pictures and the players |
| `guide` | The heading outline: the line at its side, its text and the entry being read. `alignment` sets its entries at the `left`, the `center` or the `right` when neither the route nor the site says (`routeGuideBrandAlignment`), the line stands at the side the entries are aligned to (none is drawn when they are centered), and `markerWidth` draws a bar beside the entry being read |
| `breadcrumb` | The way from the home page to the page being read |
| `navigation` | The buttons to the previous and the next document, of a paginated container and back to the top |
| `heading`, `link`, `code`, `table`, `quote`, `alert` | What a Markdown document is drawn with: headings, links, code, tables, quotes and the notes that start with `[!NOTE]` |
| `footer` | The bar at the bottom |

Values are written as a stylesheet writes them:

- **A measure** has a unit (`12px`, `0.4rem`, `50%`) or is `0`, and can be worked out with `calc()`, `min()`, `max()` or `clamp()`. A padding takes one to four measures, and the room it leaves at each side is at most 8% of the window, so a look chosen on a wide screen keeps the text readable on a phone.
- **A color** is a code (`#1f2328`), a name, a function such as `rgb()` or `color-mix()`, or a color of the theme: `var(--primary)`, `var(--secondary)`, `var(--text)`, `var(--text-secondary)`, `var(--background)`, `var(--card-background)`, `var(--card-border)`. A background also takes a gradient.
- **A shadow** is `none` or one or more shadows.
- `fontFamily` lists the names of typefaces with no quotes; `lineHeight` is a number from 1 to 3 and a font weight a number from 100 to 900.
- `itemAlignment` and `alignment` are `left`, `center` or `right`; `decoration` and `hoverDecoration` are `none` or `underline`; `tint` is a percentage.

A value that is none of these (a text with `;`, quotes or `url()`, a measure with no unit) is ignored, and the setting keeps what it starts as. The text colors start as the ones the theme keeps readable on its reading surface (`var(--markdown-text)`, `var(--markdown-muted)`, `var(--markdown-link)`); links start underlined, so they are told apart from the text by more than their color.

What every setting starts as:

| Setting | Starts as |
| --- | --- |
| `page.background` | `var(--card-background)` |
| `page.contentMaxWidth` | `1200px` |
| `page.contentPadding` | `24px 18px 80px` |
| `page.fontFamily` | `system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif` |
| `page.fontSize` | `1rem` |
| `page.lineHeight` | `1.65` |
| `header.background` | `var(--card-background)` |
| `header.borderWidth` | `1px` |
| `header.borderColor` | `var(--card-border)` |
| `header.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `header.blur` | `0px` |
| `header.padding` | `0.5rem 18px` |
| `control.background` | `transparent` |
| `control.hoverBackground` | `color-mix(in srgb, var(--text) 10%, transparent)` |
| `control.borderWidth` | `0px` |
| `control.borderColor` | `var(--card-border)` |
| `control.radius` | `0.4rem` |
| `menu.docked` | `false` |
| `menu.openOnLoad` | `true` |
| `menu.width` | `300px` |
| `menu.background` | `var(--card-background)` |
| `menu.borderWidth` | `1px` |
| `menu.borderColor` | `var(--card-border)` |
| `menu.padding` | `0.75rem 0.5rem` |
| `menu.itemPadding` | `0.375rem 0.75rem` |
| `menu.itemRadius` | `0.25rem` |
| `menu.itemGap` | `2px` |
| `menu.itemAlignment` | `left` |
| `menu.itemFontSize` | `0.95rem` |
| `menu.itemFontWeight` | `500` |
| `menu.itemColor` | `var(--markdown-text, var(--text))` |
| `menu.itemHoverBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `menu.itemActiveBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `menu.itemActiveColor` | `var(--markdown-link, var(--primary))` |
| `container.background` | `transparent` |
| `container.borderWidth` | `0px` |
| `container.borderColor` | `var(--card-border)` |
| `container.radius` | `0.4rem` |
| `container.shadow` | `none` |
| `container.padding` | `0px` |
| `surface.background` | `var(--card-background)` |
| `surface.borderWidth` | `1px` |
| `surface.borderColor` | `var(--card-border)` |
| `surface.hoverBorderColor` | `var(--markdown-link, var(--primary))` |
| `surface.radius` | `0.4rem` |
| `surface.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `guide.alignment` | `left` |
| `guide.background` | `transparent` |
| `guide.ruleWidth` | `1px` |
| `guide.ruleColor` | `var(--card-border)` |
| `guide.padding` | `0.25rem 0 0.25rem 1rem` |
| `guide.fontSize` | `0.8rem` |
| `guide.linkColor` | `var(--markdown-muted, var(--text-secondary))` |
| `guide.activeColor` | `var(--markdown-link, var(--primary))` |
| `guide.activeFontWeight` | `600` |
| `guide.markerWidth` | `0px` |
| `breadcrumb.fontSize` | `0.8rem` |
| `breadcrumb.itemPadding` | `0.4rem 0.8rem` |
| `breadcrumb.itemRadius` | `1.5rem` |
| `breadcrumb.color` | `var(--markdown-text, var(--text))` |
| `breadcrumb.hoverBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `breadcrumb.activeBackground` | `color-mix(in srgb, var(--text) 6%, transparent)` |
| `breadcrumb.activeColor` | `var(--markdown-link, var(--primary))` |
| `navigation.background` | `transparent` |
| `navigation.borderWidth` | `1px` |
| `navigation.borderColor` | `var(--card-border)` |
| `navigation.hoverBorderColor` | `var(--markdown-link, var(--primary))` |
| `navigation.radius` | `0.4rem` |
| `navigation.color` | `var(--markdown-text, var(--text))` |
| `navigation.hoverColor` | `var(--markdown-link, var(--primary))` |
| `heading.fontWeight` | `700` |
| `heading.ruleWidth` | `0px` |
| `heading.ruleColor` | `var(--card-border)` |
| `heading.h1Size` | `clamp(2rem, 1.4rem + 2.4vw, 3rem)` |
| `heading.h2Size` | `clamp(1.5rem, 1.25rem + 1vw, 2rem)` |
| `heading.h3Size` | `1.5rem` |
| `link.color` | `var(--markdown-link, var(--primary))` |
| `link.decoration` | `underline` |
| `link.hoverDecoration` | `underline` |
| `code.background` | `var(--markdown-code-background, var(--card-background))` |
| `code.borderWidth` | `1px` |
| `code.borderColor` | `var(--card-border)` |
| `code.radius` | `0.4rem` |
| `table.borderColor` | `var(--card-border)` |
| `table.stripeBackground` | `color-mix(in srgb, var(--text) 4%, transparent)` |
| `table.headerBackground` | `transparent` |
| `table.cellPadding` | `0.75rem` |
| `quote.borderWidth` | `2px` |
| `quote.borderColor` | `var(--card-border)` |
| `quote.color` | `var(--markdown-muted, var(--text-secondary))` |
| `alert.borderWidth` | `5px` |
| `alert.radius` | `0.4rem` |
| `alert.padding` | `1rem` |
| `alert.tint` | `10%` |
| `alert.shadow` | `0 1px 2px 0 rgb(0 0 0 / 0.1)` |
| `footer.background` | `var(--background)` |
| `footer.borderWidth` | `1px` |
| `footer.borderColor` | `var(--card-border)` |
| `footer.padding` | `1.5rem 18px` |
| `footer.color` | `var(--text-secondary)` |

## JSON context: the whole documentation in one file

For each language, the command line writes one JSON file that carries the whole documentation of the newest version, to be handed to an AI model or read by a program:

```text
gitpagedocs/docs/versions/<version>/<language>/jsoncontext/contextjsondocs.json
```

It carries the site and its settings, the layouts of the project, every menu and submenu with its id, and every page with its title, its description, its address in the site, what its files say (Markdown, HTML, diagrams, code, covers, downloads and links) and every address it names: links, pictures, videos, audios, PDFs and files to download. A video or an audio a service keeps is given by the address that opens it, and a file of the documentation by the address the site serves it at, with its place in the project.

**Opening it in the site.** Add `jsoncontext=<file name>` to the address of the documentation. The site shows the file of the language the address names (`lang`, or else `menu`; with neither, the language being read) and of the version shown (`version`). It shows it as a browser shows a JSON file: the whole text of the file and nothing else, so whoever selects the page and copies it takes the file as it is stored:

```text
https://<owner>.github.io/<repo>/?lang=pt&jsoncontext=contextjsondocs.json
https://vidigal-code.github.io/git-page-docs/<owner>/<repo>?menu=en&id=1&jsoncontext=contextjsondocs.json
```

Add `jsoncontextview=page` to read the same file in a page of the site, under its title and what it holds, with buttons to copy it, save it, open the stored file and go back to the documentation. A site whose `site.jsonContext.view` is `page` shows that page first, and `jsoncontextview=file` asks it for the file itself.

**The button of the header.** The header draws a button with an exclamation mark that opens the JSON context in a dialog over the page, with no address to type: one tab for each language the documentation is written in, starting with the language being read, and under it the whole file as it is stored, with buttons to copy it, save it and open the stored file in the browser. A file is fetched only when its language is chosen. `site.headerControls.jsonContext` set to `false` leaves the button out, `site.icons.jsonContext` chooses its icon, and a site that is written no file, because its `site.jsonContext.enabled` is `false` or because it asks for a password, draws none.

**When it is written.** Every time the command line writes the site (`gitpagedocs`, `gitpagedocs ai`, `gitpagedocs document`), from the files as they are on disk, so it always carries every page, whoever wrote them. The documentation studio writes it too, into what it exports. After a change made by hand, write it again:

```bash
gitpagedocs context
```

**Settings.** Everything about it is a setting under `site.jsonContext`; a setting that is left out keeps what it starts as:

```json
{
  "site": {
    "jsonContext": {
      "fileName": "ai-context.json",
      "versions": "all",
      "include": {
        "layouts": false
      },
      "contentTypes": [
        "md",
        "video",
        "audio",
        "downloads"
      ]
    }
  }
}
```

| Setting | Starts as | What it does |
| --- | --- | --- |
| `enabled` | `true` | Writes the files and lets the site show one when an address asks for it |
| `fileName` | `"contextjsondocs.json"` | Name of the file written in each language: one file name ending in `.json`, with no folder |
| `siteAddress` | `""` | The address the site is served at, which pages and files are linked from. Empty takes the address the site is published at (its repository and its publish path), then `site.rendering` |
| `versions` | `"latest"` | `latest` writes the newest version only; `all` writes every version the site lists |
| `indent` | `2` | Spaces each level is indented with, from 0 to 8; `0` writes the file in one line |
| `maxFileCharacters` | `200000` | A file longer than this is listed without what it says, marked `"textOmitted": "tooLong"` |
| `view` | `"file"` | How the site shows the file: `file` is its text and nothing else, as a browser shows a JSON file; `page` is a page of the site with buttons to copy it and save it |
| `include.site` | `true` | The name of the site, its address, its languages and its versions |
| `include.configuration` | `true` | The settings of the site, what the version says for all its pages and the settings of each page |
| `include.layouts` | `true` | The layouts the project keeps in its layouts folder, with their colors |
| `include.menus` | `true` | The menus and submenus, with their ids, in the order the site shows them |
| `include.pages` | `true` | One entry for each page |
| `include.text` | `true` | What the files of a page say: Markdown, HTML, diagrams, code and the content of covers, downloads and links |
| `include.links` | `true` | The addresses each page names: links, pictures, videos, audios, PDFs and files to download |
| `include.protectedPages` | `false` | Also the pages only some readers may open, and the file of a site that asks for a password |
| `contentTypes` | `md`, `source-viewer`, `html`, `video`, `audio`, `pdf`, `mmd`, `code`, `downloads`, `home`, `links` | The kinds of content whose pages and menus are described, by the names an address gives them in `only=<type>` |

**What stays out.** The file is open to everyone who reaches the site or the repository. A site that asks for a password gets none, and a page with `authorization` is left out, unless `include.protectedPages` is on. The settings are copied without `docsAccess`, `auth`, `authorization` and any value kept under a name that tells of a key, a secret, a token, a password or a credential. Only files of the project are read, and none that keeps a secret (`.env`, private keys).

**The shape of the file:**

```json
{
  "format": "gitpagedocs-json-context",
  "formatVersion": 1,
  "language": "en",
  "version": "1.0.0",
  "site": {
    "name": "Engine",
    "address": "https://ada.github.io/engine/",
    "defaultLanguage": "en",
    "languages": [
      "en",
      "pt",
      "es"
    ],
    "versions": [
      "1.0.0"
    ]
  },
  "configuration": {
    "site": {
      "defaultTheme": "aurora-dark"
    },
    "version": {
      "routeDefaults": {
        "titlePosition": "center"
      }
    }
  },
  "layouts": [
    {
      "id": "aurora-dark",
      "name": "Aurora Dark",
      "mode": "dark",
      "colors": {
        "primary": "#22c55e"
      }
    }
  ],
  "menus": [
    {
      "id": 1,
      "title": "Guides",
      "type": "md",
      "pageId": 1,
      "submenus": [
        {
          "id": 2,
          "title": "Install",
          "type": "md",
          "pageId": 2
        }
      ]
    }
  ],
  "pages": [
    {
      "id": 1,
      "type": "md",
      "title": "Overview",
      "description": "What the project does",
      "address": "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=1",
      "file": "gitpagedocs/docs/versions/1.0.0/en/md/overview.md",
      "text": "# Overview\n\nRead the [guide](https://example.com/guide).",
      "links": [
        {
          "url": "https://example.com/guide",
          "text": "guide",
          "kind": "link"
        }
      ]
    },
    {
      "id": 5,
      "type": "video",
      "title": "Tour",
      "address": "https://ada.github.io/engine/?version=1.0.0&menu=en&lang=en&id=5",
      "media": {
        "kind": "youtube",
        "url": "https://www.youtube.com/watch?v=r8jQ9hVA2qs"
      },
      "links": [
        {
          "url": "https://www.youtube.com/watch?v=r8jQ9hVA2qs",
          "text": "Tour",
          "kind": "video"
        }
      ]
    }
  ]
}
```

A page made of several contents has `"type": "composed"` and lists its `blocks` by the pages they show. A page whose file is a configuration (cover, downloads, links, code, a diagram with a scenario) carries it under `data`, and the files it names under `files`.


## Adding a version or document

Create a version directory and its config, then register it in `versionControl.versions` with `id` and `path`. Add a `routesMd` entry with a unique page ID and localized paths; add matching menu destinations. Keep `routeDefaults` for values shared by all routes; explicit route fields win. See Navigation for recursive menus and `routeGuide` overrides.

Display settings are public configuration. Never store provider credentials or private keys in site JSON. The examples in Authorized routes demonstrate client-side controls, not server-side protection of downloadable files.

The `quickNavigation` entry controls the Ctrl+K button's icon/text appearance. The keyboard shortcut and search panel remain available.

> Version: 0.0.28
