# Navigation and nested menus

On small screens, the theme and language icon buttons fill the mobile menu row and keep their icons centered. The same controls remain compact in the desktop header.

With the navigation padlock unlocked, Previous and Next center the current destination inside the desktop sidebar or mobile drawer. Opening, unlocking or resizing the menu also centers it, within the available scroll range. Manual menu scrolling is preserved between page changes; a locked menu keeps its position. This scroll is independent of the document.

The official icon defaults apply from the first render, including loading, repository-opening and unavailable-configuration states. An explicit `reactIcon: false` still selects localized text after settings load. See [Narrow and foldable screens](responsive-layout.md) for widths from 280 to 768 CSS pixels and folding/orientation checks.

The document outline is configured separately with `routesMd[].routeGuideTags`. The official pages select `["h1", "h2", "h3"]`; omitted lists retain all six heading levels, and `[]` leaves only explicit Markdown markers. See [Configure the document guide](route-guide.md) for safe element tags, ID filters and labels.

Routes define page content; menus define how readers reach it. Configure them in `gitpagedocs/docs/versions/<version>/config.json`. Site-wide presentation options belong to `gitpagedocs/config.json`.

```json
{
  "site": {
    "nestedMenusEnabled": true,
    "routeGuide": true
  }
}
```

## Introduction guide

The `/introduction-guide` route is available in repository-search builds. Its chapter tour follows native page scrolling. Starting with viewer version 0.0.16, stopping at a chapter transition keeps the text readable without adjacent chapters overlapping. Parallax effects, reduced-motion preferences and the stacked layout for short landscape viewports remain supported.

Viewer version 0.0.18 advances or returns one chapter per wheel/trackpad gesture, keyboard step or vertical swipe. Chapter changes and chapter-rail selections are immediate, so text does not stop between scenes. Back to top also jumps immediately and focuses the hero. Short landscape viewports retain the stacked reading layout.

One play/pause button in the header controls the guide effects and the selected theme's animated background together, including the fallback backdrop for legacy themes. Effects start enabled; pausing preserves the current chapter and content. The operating system's reduced-motion preference always takes precedence; the disabled control explains when the system has reduced animations. The title is visible from the first render without animated blur or per-character stagger; optional parallax uses small offsets and section reveals are brief. The controls do not alter existing theme palettes.

Expanding video, audio or HTML preserves the selected file and the same player or iframe instance when opening and closing. The viewer requests native fullscreen when available; Escape or browser controls close it and synchronize the URL. If fullscreen is unavailable or denied, the same content expands inside the page without a modal, with a close button and Escape handling within the expanded region. Markdown and PDF keep their existing viewing behavior. While a container fills the screen, the page under it does not scroll: the container is the only thing that scrolls, and its buttons stay at the end of its bar.

## Build a menu tree

Each `menusHeaderMd` entry has an `id` and localized `pt`, `en`, `es` objects with `title` and optional `pathClick`. Add `submenus` containing more entries to nest the tree. A language object may also contain localized `submenus` with the same title/path structure. Use one form consistently to avoid listing the same child twice.

Groups without `pathClick` organize children. For a Markdown route destination, use its actual localized path from `routesMd[].path`. Source-viewer, video, audio, PDF and explicitly composed `pages` register `page:<id>`; a plain Markdown route uses its file path. The example below uses version `0.0.8`: replace that segment with the version you are editing and create the three chapter files.

```json
{
  "routeDefaults": {
    "routeGuide": false
  },
  "routesMd": [
    {
      "id": 101,
      "routeGuide": true,
      "path": {
        "pt": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md",
        "en": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md",
        "es": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 900,
      "pt": {
        "title": "Guia"
      },
      "en": {
        "title": "Guide"
      },
      "es": {
        "title": "Guía"
      },
      "submenus": [
        {
          "id": 901,
          "pt": {
            "title": "Capítulos"
          },
          "en": {
            "title": "Chapters"
          },
          "es": {
            "title": "Capítulos"
          },
          "submenus": [
            {
              "id": 101,
              "pt": {
                "title": "Primeiro capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md"
              },
              "en": {
                "title": "First chapter",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md"
              },
              "es": {
                "title": "Primer capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

## Nesting behavior

A parent can be both a document and a group. Keep its localized `pathClick` together with `submenus`: the title opens its Markdown page, while the separate arrow expands or collapses children. The scaffold includes useful overviews for all eight parent groups. Breadcrumb ancestors link to those documents; the current destination remains the current breadcrumb. A group without a path can still organize children, but has no destination to open.

The following excerpt uses the scaffold's existing Markdown routes 31, 32 and 13. Merge it into `menusHeaderMd` and retain the matching `routesMd` definitions and files:

```json
{
  "id": 1000,
  "en": {
    "title": "Guides",
    "pathClick": "gitpagedocs/docs/versions/0.0.33/en/md/guides.md"
  },
  "pt": {
    "title": "Guias",
    "pathClick": "gitpagedocs/docs/versions/0.0.33/pt/md/guides.md"
  },
  "es": {
    "title": "Guías",
    "pathClick": "gitpagedocs/docs/versions/0.0.33/es/md/guides.md"
  },
  "submenus": [
    {
      "id": 1001,
      "en": {
        "title": "Configure your site",
        "pathClick": "gitpagedocs/docs/versions/0.0.33/en/md/configure-your-site.md"
      },
      "pt": {
        "title": "Configure seu site",
        "pathClick": "gitpagedocs/docs/versions/0.0.33/pt/md/configure-your-site.md"
      },
      "es": {
        "title": "Configura tu sitio",
        "pathClick": "gitpagedocs/docs/versions/0.0.33/es/md/configure-your-site.md"
      },
      "submenus": [
        {
          "id": 13,
          "en": {
            "title": "Configuration",
            "pathClick": "gitpagedocs/docs/versions/0.0.33/en/md/configuration.md"
          },
          "pt": {
            "title": "Configuração",
            "pathClick": "gitpagedocs/docs/versions/0.0.33/pt/md/configuration.md"
          },
          "es": {
            "title": "Configuración",
            "pathClick": "gitpagedocs/docs/versions/0.0.33/es/md/configuration.md"
          }
        }
      ]
    }
  ]
}
```

`site.nestedMenusEnabled: true` renders expandable recursive menus. You may add another `submenus` array at any node: there is no fixed application depth limit. The configuration must remain finite and practical for browser memory and usability. Setting it to `false` displays destinations as a flat list; it does not remove nested pages.

The tree supplies sidebar navigation, search labels, parent expansion and breadcrumb trails. Keep IDs stable and unambiguous; nodes pointing at a protected page follow its authorization rules. Apply the same structure to `menusHeaderSourceViewer`, `menusHeaderHtml`, `menusHeaderVideo` , `menusHeaderAudio` and `menusHeaderPdf`. `hierarchyMenu` orders the type sections; `hierarchyPage` orders content containers that share a page ID.

## Breadcrumbs: routeGuide

The breadcrumb trail has 1rem of spacing above and below (16 CSS pixels at the default root font size), separating the navigation path from the surrounding content.

`routeGuide` controls the breadcrumb trail. Resolution order is the page's `routesMd[].routeGuide`, then the version's `routeDefaults.routeGuide`, then `site.routeGuide`, with `true` as the fallback. The example disables breadcrumbs for the version and enables them for chapter 101. Existing version `0.0.8` files can use the same fields.

`routeGuideBrand` and `routeGuideBrandPosition` are separate settings for the document's heading outline/table of contents; they do not control breadcrumbs.

## Links from one page to another

A link of a Markdown page can name another document by its file, read from the place of the one it is in, so the same link works in the repository and on the site:

```markdown
See [Themes and layouts](themes.md), or go to [how a site is published](getting-started.md#read-and-publish).
```

The site leads it to the page that shows that document, in the language being read, and opens it at the heading after `#`. A link to the file of a PDF, a video or an audio opens the page that shows it too. A file no page shows keeps the address it was written with.

A link to a page, a button of a container and a link of the cover open it in place: the site is not loaded again, the menu does not open over the text, the reading mode stays open, and the Back button of the browser returns to the page that was being read. In another tab, a link opens the same page, with the version and the look that were being read. The menu, Previous and Next, the breadcrumb and the quick navigation go on writing the address of the page in place of the one before.

## URLs and previous/next

Versioned URLs use `/v/<version>/`; `?lang=pt` selects a language and `?id=101` selects a page ID. `?name=chapter` selects the document slug. Keep `versionControl.versions[].path` pointing at the matching version config. `site.activeNavigation` enables quick navigation and its Ctrl+K shortcut. Footer previous/next controls follow available menu destinations; focus-mode document navigation has its own option. See Focus mode for its section and document controls.

Footer previous/next buttons use `site.icons.documentPrevious` (`LuChevronLeft`) and `site.icons.documentNext` (`LuChevronRight`) by default. Set `reactIcon: false` on either entry to show its translated text; each entry also accepts `tag`, `size`, `colorDark` and `colorLight`. Appearance does not change navigation: the footer appears when more than one menu destination is available, and the unavailable direction stays disabled at the ends.

The navigation group is inside the Markdown container, below the document with an 8px gap. It follows `site.documentNavigation.position` (`left`, `center` or `right`) and includes Back to top when `site.backToTop` allows it. For multiple Markdown blocks, the last visible block owns the group; pages without visible Markdown keep the controls after their content. Focus-mode section and document controls remain separate.

Test a new menu from the sidebar, by direct URL and in each enabled language; verify the destination exists and is allowed for the current reader.

> Version: 0.0.33
