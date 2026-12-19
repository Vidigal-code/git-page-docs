# Configure the document guide

The document guide is the outline of the current Markdown document. It is separate from the site menu, breadcrumbs and the introductory GitPageDocs guide. Configure it on the corresponding item in `routesMd` inside the version configuration.

On desktop screens wider than 1024 CSS pixels, the side guide ends after its last entry instead of stretching to the article height. Since 0.0.25, it can grow to the available viewport height below the header before its entries need internal scrolling. This side layout takes precedence over `tocScrollMaxHeightDesktop`; centered guides above the content and layouts at 1024 pixels and below retain their previous sizing rules. A small bar in the active entry's theme color follows the section marked while scrolling. The indicator uses the existing section tracking without continuous animation.

Since 0.0.28, the scroll area reserves 1.5rem between the guide entries and its scrollbar (24 CSS pixels at the default root font size). Browsers supporting `::-webkit-scrollbar` use a 4px scrollbar with a transparent track and a subtle theme-colored thumb when forced colors are off. Other browsers retain their supported native thin scrollbar; accessibility color settings take precedence.

## Select the indexed elements

Starting with 0.0.21, `routeGuideTags` chooses which HTML element types become automatic guide entries after Markdown is rendered. This site explicitly uses `h1`, `h2` and `h3` to keep long reference pages navigable. The original spelling and capitalization of each JSON field matter.

```json
{
  "id": 43,
  "routeGuideBrand": true,
  "routeGuideTags": ["h1", "h2", "h3"],
  "routeGuideSpecificBrand": [],
  "routeGuideBrandPosition": "left",
  "routeGuideBrandContainerTop": false
}
```

Merge these options into an existing Markdown route, preserving its `path`, title and translated descriptions. The fragment alone does not define document sources.

| Setting | Effect |
| --- | --- |
| `routeGuideBrand: true` | Enables automatic document-guide entries. |
| `routeGuideBrand: false` | Disables automatic entries without removing content or explicit markers. |
| `routeGuideTags: ["h1", "h2", "h3"]` | Indexes those heading levels automatically. |
| Omitted `routeGuideTags` | Preserves the legacy `h1` through `h6` behavior. |
| `routeGuideTags: []` | Disables automatic indexing; explicit Markdown markers remain available. |
| `routeGuideSpecificBrand` | Filters eligible automatic entries by element ID. An empty list does not narrow them. |
| `routeGuideBrandPosition` | Sets where the guide stands in relation to the document: `left`, `center` or `right`. |
| `routeGuideBrandAlignment` | Aligns the entries inside the guide: `left`, `center` or `right`. |
| `routeGuideBrandContainerTop` | Places the guide above the document when true; false allows the beside-content layout on wider screens. |

## Align the entries

`routeGuideBrandAlignment` sets where the entries stand inside the guide: `left`, `center` or `right`. It is separate from `routeGuideBrandPosition`, which sets where the guide itself stands, so a guide at the right of the document can keep its entries at the left:

```json
{
  "id": 43,
  "routeGuideBrand": true,
  "routeGuideBrandPosition": "right",
  "routeGuideBrandAlignment": "left"
}
```

The alignment applies at every screen width. On screens wider than 1024 CSS pixels, the entry of a deeper heading steps in from the side the entries are aligned to, and the bar of the active entry stands at the right when they are aligned to the right; centered entries have no step.

To align the guide of every document, write `routeGuideBrandAlignmentDefault` in `site`, in `gitpagedocs/config.json`:

```json
{
  "site": {
    "routeGuideBrandAlignmentDefault": "left"
  }
}
```

| Where it is written | Key | Guides it aligns |
| --- | --- | --- |
| An item of `routesMd` | `routeGuideBrandAlignment` | The guide of that document |
| `routeDefaults` of a version configuration | `routeGuideBrandAlignment` | Every Markdown route of that version |
| `site` | `routeGuideBrandAlignmentDefault` | Every document of the site |

The alignment of a route wins over the one of `routeDefaults`, which wins over the one of the site. A value that is none of the three names counts as left out. When no alignment is written, the entries stay where they stood before the option existed: centered when the position is `center` and on screens up to 1024 CSS pixels wide, and at the left otherwise.

The keys are the same in every configuration format (`.json`, `.js`, `.ts`, `.xml`, `.txt` and `.ini`). In an `.ini` file:

```ini
[site]
routeGuideBrandAlignmentDefault = left
```

## Use semantic headings first

Write one `#` title and use `##` and `###` for the main sections and subsections. Heading levels express the document hierarchy; do not select them only to change font sizes. With the default shown above, fourth-level and deeper headings still render in the document but do not add automatic guide entries.

The option accepts safe HTML tags supported by the Markdown sanitizer. For example, selecting `p` can index paragraphs; adding it to a long reference can make the outline much larger. A tag selection does not allow scripts, embeds or other removed HTML to survive sanitization. Use explicit tag names; there is no wildcard configuration.

## Filter by an element ID

`routeGuideTags` selects element types. `routeGuideSpecificBrand` selects IDs among eligible entries; it does not independently enable a tag excluded by `routeGuideTags`. Check the rendered ID or copy the element link before adding it. Heading text, accents and duplicate headings can affect generated IDs. Translations can have different IDs, so test every enabled language.

```json
{
  "routeGuideTags": ["h2"],
  "routeGuideSpecificBrand": ["select-the-indexed-elements", "use-semantic-headings-first"]
}
```

This example refers to two headings in the English version of this page. Do not paste the same IDs into an unrelated document and expect entries to appear.

## Keep deliberate Markdown markers

Use the explicit `markdownMarkers` feature when an important sentence or element needs a named destination without changing the document's heading hierarchy. See [Markdown markers](markdown-markers.md) for matching rules and style configuration. Selecting `[]` for automatic tags does not erase those markers; `routeGuideBrand` enables or disables automatic indexing; explicit markers remain available when it is false.

## Distinguish three navigation layers

- The menu selects documents and categories through localized `pathClick` and `submenus`.
- `RouteGuide` controls breadcrumb navigation and inherits through site, version defaults and route configuration.
- `routeGuideBrand` and `routeGuideTags` control this document's automatic outline entries.

For a narrow viewport, begin with three heading levels, concise headings and left-aligned guide text. See [Narrow and foldable screens](responsive-layout.md) for a practical configuration and verification sequence.

## Labels, empty elements and stable destinations

For an indexed element, the guide chooses its label from `title`, then `alt`, then normalized visible text. Long text is limited to 96 characters followed by an ellipsis, so indexing a paragraph does not copy an entire section into the guide. An explicit Markdown marker keeps its configured label when it targets the same element.

Textless `br`, `hr`, `img` and `input` elements use the tag name when no better label is available. Empty containers are ignored. Only the Markdown sanitizer's safe tag set is eligible; adding a tag to the list never allows unsafe HTML through.

The renderer resolves duplicate IDs so guide destinations stay distinguishable. IDs are document destinations, not menu page IDs. Recheck an ID filter after changing repeated headings, custom HTML or document structure. Clicking a target inside collapsed `details` opens its containing disclosure elements so the destination can be seen.

## Verify the result

Open the page in each language; compare entries with the visible headings, click the first and last entries, and check keyboard focus. Try the route with an explicit tag list, an omitted list and an empty list with a marker. Then resize the viewport while keeping the same document open. A missing entry should lead you to its tag, ID, marker rule and route switch before changing the Markdown renderer.


## Index other Markdown elements

Use the HTML tag produced by Markdown: `p` for paragraphs, `li` for list items, `blockquote` for quotations, `pre` for fenced blocks, `table` for tables and `img` for images. For example:

```json
{ "routeGuideTags": ["h1", "h2", "h3", "p", "li", "blockquote", "pre", "table", "img"] }
```

Selecting both a container and its children can create several entries for the same passage. Prefer the few element types that help readers navigate. Tags are trimmed, matched case-insensitively and deduplicated. Unsupported tags are skipped and reported in the browser console. A value that is not an array is reported and falls back to the legacy heading levels; correct the configuration instead of relying on that fallback.

> Version: 0.0.27
