/**
 * Regenerates the `gitpagelayouts/` folder, the canonical home of the official
 * layout themes, from its source files:
 *
 *   gitpagelayouts/
 *     source/config.json          (names the files below in `extends`, and the fallback IDs)
 *     source/base.json            (shared defaults, mode defaults and palette rules)
 *     source/layouts/<family>.json (the layouts of one theme family)
 *     config.json                 (generated index: the source files joined, a layout that extends another kept as it is written)
 *     templates/*.json            (generated: full JSON theme template per layout)
 *     README.md                   (generated index of every layout)
 *     docs/<id>.md                (generated documentation per layout)
 *
 * Run it after changing any layout: `pnpm run layouts:sync`.
 */
import fs from "node:fs";
import path from "node:path";
import { LAYOUTS_CONFIG_FILENAME, writeExpandedTemplates } from "./layouts-config.mjs";
import { writeAnimatedLayoutData } from "./animated-layout-data.mjs";
import { LAYOUTS_SOURCE_DIRNAME, writeLayoutsIndex } from "./layouts-source.mjs";

const ROOT = process.cwd();
const LAYOUTS_DIR = path.join(ROOT, "gitpagelayouts");
const DOCS_DIR = path.join(LAYOUTS_DIR, "docs");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function colorTable(colors) {
  const rows = Object.entries(colors ?? {})
    .map(([name, value]) => `| \`${name}\` | \`${value}\` |`)
    .join("\n");
  return ["| Token | Value |", "| --- | --- |", rows].join("\n");
}

function typographySection(typography) {
  if (!typography) return "_Not specified._";
  const sizes = Object.entries(typography.fontSize ?? {})
    .map(([name, value]) => `| \`${name}\` | \`${value}\` |`)
    .join("\n");
  return [
    `- Font family: \`${typography.fontFamily ?? "inherit"}\``,
    "",
    "| Size token | Value |",
    "| --- | --- |",
    sizes,
  ].join("\n");
}

function inlineCode(value) {
  return "`" + value + "`";
}

function backgroundLayerRow(layer) {
  const colors = layer.colors.map(inlineCode).join(", ");
  return `| \`${layer.id}\` | \`${layer.kind}\` | ${layer.count} | ${colors} |`;
}

function backgroundSection(background) {
  if (!background) return "";
  const layers = background.layers.map(backgroundLayerRow);
  return [
    "", "", "## Animated background", "",
    "This preset uses Motion for decorative depth and continuous movement. It respects reduced-motion preferences and includes a pause/resume control. Its palette and content remain usable without animation.",
    "", "| Layer | Kind | Count | Colors |", "| --- | --- | --- | --- |", ...layers,
    "", "### Editable preset", "",
    "The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.",
    "", "```json", JSON.stringify(background, null, 2), "```", "",
    "`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.",
  ].join("\n");
}

function layoutDoc(layout, template) {
  const paired = layout.supportsLightAndDarkModesReference
    ? `Paired light/dark group: \`${layout.supportsLightAndDarkModesReference}\``
    : "Standalone (single mode)";
  return `# ${layout.name}

${layout.preview}

| Field | Value |
| --- | --- |
| Id | \`${layout.id}\` |
| Mode | \`${layout.mode}\` |
| Author | ${layout.author} |
| Template | [\`${layout.file}\`](../${layout.file}) |
| Light/dark pairing | ${paired} |

## Colors

${colorTable(template?.colors)}

## Typography

${typographySection(template?.typography)}${backgroundSection(template?.backgroundEffects)}

## Usage

Set it as the default theme in \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "defaultTheme": "${layout.id}" } }
\`\`\`

Or preview it on any Git Page Docs site via the URL parameter \`?theme=${layout.id}\`.
`;
}

function readmeRow(layout) {
  const pair = layout.supportsLightAndDarkModesReference ? inlineCode(layout.supportsLightAndDarkModesReference) : "—";
  return `| [\`${layout.id}\`](docs/${layout.id}.md) | ${layout.name} | \`${layout.mode}\` | ${pair} | ${layout.preview} |`;
}

function readmeIndex(layouts) {
  const rows = layouts.map(readmeRow).join("\n");
  return `# Git Page Layouts

Canonical home of the official Git Page Docs layout themes. Any repository can
consume these layouts:

- **Official remote (default):** generated \`gitpagedocs/config.json\` files
  point at this folder's \`config.json\` and \`templates/\`.
- **Self-hosted:** generate \`gitpagelayouts/\` with
  \`npx @gitpagedocs/cli --layoutconfig\`, which sets local layout paths and disables
  the official source in your site config. If copying this folder manually, set
  \`site.layoutsConfigPathOfficial: false\` and the corresponding local paths.

The source of truth is the \`source/\` folder, a configuration kept in several
small files: \`source/config.json\` names the others in \`extends\` and holds
\`fallbackLayoutIds\`, the minimal fallback selection; \`source/base.json\` holds
shared values, dark/light defaults and palette rules; and each
\`source/layouts/<family>.json\` holds the layouts of one theme family, each
combining catalog metadata, colors and optional overrides. To add a family,
create its file and name it in \`extends\`, in the place it takes in the catalog.

A layout does not repeat what another one changes. Its \`extends\` names a
layout by its id: what that layout changes (\`overrides\`) is taken first, and
the layout writes only what differs. Groups are joined key by key, and an item
of a list such as \`layers\` is joined with the one of the same \`id\`. A text of
\`overrides\` names a color of the palette as \`{primary}\`, or as
\`{primary|0.5}\` for a transparency, so the light layout of a family draws the
background of the dark one with its own colors and writes only the opacity of
each layer.

Run \`pnpm run layouts:sync\` after editing the source to regenerate
\`config.json\` (the source files joined into the one index every site reads,
where a group or a list that fits in one line is written in one line),
\`templates/<id>.json\`, this catalog and the per-layout documentation. The index
and the full template format remain compatible with existing viewers.

A viewer that reads this official index draws every template from it, with the
shared values, the palette rules and the overrides the index carries, so it
asks for one file instead of one for each layout. The \`templates/\` files stay
for the viewers already published and for a project that copies one to change it.

## Animated presets

The additional animated themes combine stars, meteor streaks, falling Matrix
characters, orbs, grids and waves. Each preset defines
\`overrides.backgroundEffects\` in its \`source/layouts\` entry; expansion places
\`backgroundEffects\` at the template root. Synchronization also compiles these
presets into \`cli/data/animated-layouts.mjs\`, so local CLI generation offers the
same palettes and backgrounds without reading files outside its package.

Choose a theme with \`site.defaultTheme\` or the theme selector. Customize speed,
colors, density and parallax through \`site.backgroundEffects.overrides\` or
\`site.backgroundEffects.themes[themeId]\` in \`gitpagedocs/config.json\`.
Resolution order is template, global overrides, then per-theme overrides;
\`layers\` replaces the full array. The master \`site.backgroundEffects.enabled:
false\` disables every background. All new presets honor reduced motion and
include a pause control. Existing themes retain their original appearance.

The catalog combines 254 themes: 64 original themes, 20 standalone animated
presets and 85 paired parallax families (170 entries), the last 40 of them the
Horizon collection. Paired entries use
the same \`supportsLightAndDarkModesReference\`, allowing the mode toggle to switch
within the family. For example, choose \`aurora-borealis-dark\` or
\`aurora-borealis-light\`; customize either ID independently through \`themes\`.

Pause/resume appears beside the navigation lock in the documentation menu and in
the search-page header. A manual pause survives menu and theme changes.
\`site.backgroundEffects.overrides.accessibility.showPauseButton\` defaults to
\`true\`; \`false\` hides the button without disabling motion. Configure
\`site.icons.backgroundAnimationPause\` and \`backgroundAnimationResume\` with
\`reactIcon\`, \`tag\`, \`size\`, \`colorDark\` and \`colorLight\`;
\`reactIcon: false\` shows localized text. Use the master switch to disable effects.

## A look and a motion of its own

A template says its palette in \`colors\`, and can say more: the typeface and five
sizes of text in \`typography\`; the measures and the colors of the header, the
footer, the cards, the buttons, the selects and the task boxes in \`components\`;
and the pace of the controls, the light around them and the way the containers
enter in \`animations\`. An option that repeats what the official templates say
keeps the look the page has always had, and one that says something else is drawn
with what it says, so a copy of a template only has to write what it changes.

\`animations.containers\` moves the containers when a page opens (\`rise\`,
\`fade\`, \`slide\` or \`zoom\`), and \`frames\` writes a movement frame by frame,
from 2 to 24 of them, there or in a layer of \`backgroundEffects\`. The Themes and
layouts guide of the generated documentation lists every option. The studio of a
viewer that searches repositories (\`/create-docs\`) makes a theme by its form and
draws each change at once.

## Files

- [\`source/\`](source) — shared defaults, one file of layout definitions per family and the fallback IDs (source).
- [\`config.json\`](config.json) — the source files joined into the index sites read (generated).
- [\`templates/\`](templates) — one full JSON theme template per layout (generated).
- [\`docs/\`](docs) — one markdown page per layout (generated).

## Layouts (${layouts.length})

| Id | Name | Mode | Pair | Description |
| --- | --- | --- | --- | --- |
${rows}
`;
}

function generateDocs() {
  const { layouts } = readJson(path.join(LAYOUTS_DIR, LAYOUTS_CONFIG_FILENAME));
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  const expectedDocs = new Set(layouts.map((layout) => `${layout.id}.md`));
  for (const name of fs.readdirSync(DOCS_DIR)) {
    if (!expectedDocs.has(name)) fs.rmSync(path.join(DOCS_DIR, name));
  }
  for (const layout of layouts) {
    const templatePath = path.join(LAYOUTS_DIR, layout.file);
    const template = fs.existsSync(templatePath) ? readJson(templatePath) : null;
    fs.writeFileSync(path.join(DOCS_DIR, `${layout.id}.md`), layoutDoc(layout, template), "utf8");
  }
  fs.writeFileSync(path.join(LAYOUTS_DIR, "README.md"), readmeIndex(layouts), "utf8");
  return layouts.length;
}

const joined = await writeLayoutsIndex(LAYOUTS_DIR);
console.log(`[gitpagelayouts] joined ${joined} layouts from gitpagelayouts/${LAYOUTS_SOURCE_DIRNAME}/ into gitpagelayouts/config.json`);
const expanded = writeExpandedTemplates(LAYOUTS_DIR);
console.log(`[gitpagelayouts] expanded ${expanded.length} templates from gitpagelayouts/config.json`);
const animated = writeAnimatedLayoutData(LAYOUTS_DIR, path.join(ROOT, "cli/data/animated-layouts.mjs"));
console.log(`[gitpagelayouts] compiled ${animated.length} animated layouts for the CLI`);
const layoutsCount = generateDocs();
console.log(`[gitpagelayouts] documented ${layoutsCount} layouts in gitpagelayouts/`);
