# Git Page Layouts

Canonical home of the official Git Page Docs layout themes. Any repository can
consume these layouts:

- **Official remote (default):** generated `gitpagedocs/config.json` files
  point at this folder's `config.json` and `templates/`.
- **Self-hosted:** generate `gitpagelayouts/` with
  `npx @gitpagedocs/cli --layoutconfig`, which sets local layout paths and disables
  the official source in your site config. If copying this folder manually, set
  `site.layoutsConfigPathOfficial: false` and the corresponding local paths.

The source of truth is the `source/` folder, a configuration kept in several
small files: `source/config.json` names the others in `extends` and holds
`fallbackLayoutIds`, the minimal fallback selection; `source/base.json` holds
shared values, dark/light defaults and palette rules; and each
`source/layouts/<family>.json` holds the layouts of one theme family, each
combining catalog metadata, colors and optional overrides. To add a family,
create its file and name it in `extends`, in the place it takes in the catalog.

A layout does not repeat what another one changes. Its `extends` names a
layout by its id: what that layout changes (`overrides`) is taken first, and
the layout writes only what differs. Groups are joined key by key, and an item
of a list such as `layers` is joined with the one of the same `id`. A text of
`overrides` names a color of the palette as `{primary}`, or as
`{primary|0.5}` for a transparency, so the light layout of a family draws the
background of the dark one with its own colors and writes only the opacity of
each layer.

Run `pnpm run layouts:sync` after editing the source to regenerate
`config.json` (the source files joined into the one index every site reads,
where a group or a list that fits in one line is written in one line),
`templates/<id>.json`, this catalog and the per-layout documentation. The index
and the full template format remain compatible with existing viewers.

A viewer that reads this official index draws every template from it, with the
shared values, the palette rules and the overrides the index carries, so it
asks for one file instead of one for each layout. The `templates/` files stay
for the viewers already published and for a project that copies one to change it.

## Animated presets

The additional animated themes combine stars, meteor streaks, falling Matrix
characters, orbs, grids and waves. Each preset defines
`overrides.backgroundEffects` in its `source/layouts` entry; expansion places
`backgroundEffects` at the template root. Synchronization also compiles these
presets into `cli/data/animated-layouts.mjs`, so local CLI generation offers the
same palettes and backgrounds without reading files outside its package.

Choose a theme with `site.defaultTheme` or the theme selector. Customize speed,
colors, density and parallax through `site.backgroundEffects.overrides` or
`site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`.
Resolution order is template, global overrides, then per-theme overrides;
`layers` replaces the full array. The master `site.backgroundEffects.enabled:
false` disables every background. All new presets honor reduced motion and
include a pause control. Existing themes retain their original appearance.

The catalog combines 254 themes: 64 original themes, 20 standalone animated
presets and 85 paired parallax families (170 entries), the last 40 of them the
Horizon collection. Paired entries use
the same `supportsLightAndDarkModesReference`, allowing the mode toggle to switch
within the family. For example, choose `aurora-borealis-dark` or
`aurora-borealis-light`; customize either ID independently through `themes`.

Pause/resume appears beside the navigation lock in the documentation menu and in
the search-page header. A manual pause survives menu and theme changes.
`site.backgroundEffects.overrides.accessibility.showPauseButton` defaults to
`true`; `false` hides the button without disabling motion. Configure
`site.icons.backgroundAnimationPause` and `backgroundAnimationResume` with
`reactIcon`, `tag`, `size`, `colorDark` and `colorLight`;
`reactIcon: false` shows localized text. Use the master switch to disable effects.

## A look and a motion of its own

A template says its palette in `colors`, and can say more: the typeface and five
sizes of text in `typography`; the measures and the colors of the header, the
footer, the cards, the buttons, the selects and the task boxes in `components`;
and the pace of the controls, the light around them and the way the containers
enter in `animations`. An option that repeats what the official templates say
keeps the look the page has always had, and one that says something else is drawn
with what it says, so a copy of a template only has to write what it changes.

`animations.containers` moves the containers when a page opens (`rise`,
`fade`, `slide` or `zoom`), and `frames` writes a movement frame by frame,
from 2 to 24 of them, there or in a layer of `backgroundEffects`. The Themes and
layouts guide of the generated documentation lists every option. The studio of a
viewer that searches repositories (`/create-docs`) makes a theme by its form and
draws each change at once.

## Files

- [`source/`](source) — shared defaults, one file of layout definitions per family and the fallback IDs (source).
- [`config.json`](config.json) — the source files joined into the index sites read (generated).
- [`templates/`](templates) — one full JSON theme template per layout (generated).
- [`docs/`](docs) — one markdown page per layout (generated).

## Layouts (254)

| Id | Name | Mode | Pair | Description |
| --- | --- | --- | --- | --- |
| [`matrix-dark`](docs/matrix-dark.md) | Matrix Dark | `dark` | `matrix-1` | Dark theme with neon green accents inspired by The Matrix |
| [`matrix-light`](docs/matrix-light.md) | Matrix Light | `light` | `matrix-1` | Light theme with green accents inspired by The Matrix |
| [`default`](docs/default.md) | Default Theme | `light` | — | Clean and minimal default theme |
| [`github-dark`](docs/github-dark.md) | GitHub Dark | `dark` | `github-1` | GitHub-inspired dark theme |
| [`github-light`](docs/github-light.md) | GitHub Light | `light` | `github-1` | GitHub-inspired light theme |
| [`cyberpunk-dark`](docs/cyberpunk-dark.md) | Cyberpunk Dark | `dark` | `cyberpunk-1` | Futuristic dark theme with neon pink and cyan accents |
| [`cyberpunk-light`](docs/cyberpunk-light.md) | Cyberpunk Light | `light` | `cyberpunk-1` | Futuristic light theme with bright pink and cyan accents |
| [`aurora-dark`](docs/aurora-dark.md) | Aurora Dark | `dark` | `aurora-1` | Modern dark theme with purple + cyan accents and glassy cards |
| [`aurora-light`](docs/aurora-light.md) | Aurora Light | `light` | `aurora-1` | Modern light theme with purple + teal accents and soft shadows |
| [`nord-dark`](docs/nord-dark.md) | Nord Dark | `dark` | `nord-1` | Calm Nord-inspired dark theme (icy blues, low contrast glare) |
| [`nord-light`](docs/nord-light.md) | Nord Light | `light` | `nord-1` | Calm Nord-inspired light theme (clean, readable, modern) |
| [`sunset-dark`](docs/sunset-dark.md) | Sunset Dark | `dark` | `sunset-1` | Warm dark theme with orange + pink accents (sunset vibe) |
| [`sunset-light`](docs/sunset-light.md) | Sunset Light | `light` | `sunset-1` | Warm light theme with orange + rose accents (soft, modern UI) |
| [`mono-dark`](docs/mono-dark.md) | Mono Pro Dark | `dark` | `mono-1` | Minimal dark theme with lime accent and high readability |
| [`mono-light`](docs/mono-light.md) | Mono Pro Light | `light` | `mono-1` | Minimal light theme with lime accent and clean surfaces |
| [`oceanic-dark`](docs/oceanic-dark.md) | Oceanic Dark | `dark` | `oceanic-1` | Deep ocean dark UI with cyan and blue accents |
| [`oceanic-light`](docs/oceanic-light.md) | Oceanic Light | `light` | `oceanic-1` | Clean ocean light UI with soft aqua accents |
| [`rose-dark`](docs/rose-dark.md) | Rose Dark | `dark` | `rose-1` | Elegant dark rose palette with pink highlights |
| [`rose-light`](docs/rose-light.md) | Rose Light | `light` | `rose-1` | Soft rose light theme for modern documentation |
| [`forest-dark`](docs/forest-dark.md) | Forest Dark | `dark` | `forest-1` | Moody forest dark theme with green accents |
| [`forest-light`](docs/forest-light.md) | Forest Light | `light` | `forest-1` | Fresh forest light theme with natural greens |
| [`graphite-dark`](docs/graphite-dark.md) | Graphite Dark | `dark` | `graphite-1` | Premium graphite dark interface with blue glow |
| [`graphite-light`](docs/graphite-light.md) | Graphite Light | `light` | `graphite-1` | Minimal graphite light interface with calm contrast |
| [`lava-dark`](docs/lava-dark.md) | Lava Dark | `dark` | `lava-1` | Bold dark magma palette with hot orange accents |
| [`lava-light`](docs/lava-light.md) | Lava Light | `light` | `lava-1` | Warm light lava palette with energetic contrast |
| [`skyline-dark`](docs/skyline-dark.md) | Skyline Dark | `dark` | `skyline-1` | Night skyline dark blue palette with neon cyan |
| [`skyline-light`](docs/skyline-light.md) | Skyline Light | `light` | `skyline-1` | Airy skyline light palette with cool blue accents |
| [`emerald-dark`](docs/emerald-dark.md) | Emerald Dark | `dark` | `emerald-1` | Dark emerald style with refined green contrast |
| [`emerald-light`](docs/emerald-light.md) | Emerald Light | `light` | `emerald-1` | Elegant emerald light style for readable docs |
| [`violet-dark`](docs/violet-dark.md) | Violet Dark | `dark` | `violet-1` | Modern violet dark gradient with vivid contrast |
| [`violet-light`](docs/violet-light.md) | Violet Light | `light` | `violet-1` | Violet light palette with smooth, modern highlights |
| [`amber-dark`](docs/amber-dark.md) | Amber Dark | `dark` | `amber-1` | Dark amber interface with rich golden accents |
| [`amber-light`](docs/amber-light.md) | Amber Light | `light` | `amber-1` | Warm amber light interface with soft gold tones |
| [`slate-dark`](docs/slate-dark.md) | Slate Dark | `dark` | `slate-1` | Professional slate dark theme for technical docs |
| [`slate-light`](docs/slate-light.md) | Slate Light | `light` | `slate-1` | Professional slate light theme with neutral tones |
| [`vscode-dark`](docs/vscode-dark.md) | VSCode Dark | `dark` | `vscode-1` | Visual Studio Code Dark+ theme with editor blue accents |
| [`vscode-light`](docs/vscode-light.md) | VSCode Light | `light` | `vscode-1` | Visual Studio Code Light+ theme with clean editor tones |
| [`midnight-dark`](docs/midnight-dark.md) | Midnight | `dark` | — | Deep navy canvas with electric-blue accents |
| [`sakura-light`](docs/sakura-light.md) | Sakura | `light` | — | Soft cherry-blossom pinks on a bright canvas |
| [`carbon-dark`](docs/carbon-dark.md) | Carbon | `dark` | — | Near-black graphite with crisp white accents |
| [`neon-noir-dark`](docs/neon-noir-dark.md) | Neon Noir | `dark` | — | Black canvas with magenta and cyan neon |
| [`arctic-light`](docs/arctic-light.md) | Arctic | `light` | — | Icy whites with cool glacier-blue accents |
| [`ember-dark`](docs/ember-dark.md) | Ember | `dark` | — | Charcoal canvas glowing with warm ember orange |
| [`sage-light`](docs/sage-light.md) | Sage | `light` | — | Calm sage greens on a warm cream canvas |
| [`cobalt-dark`](docs/cobalt-dark.md) | Cobalt | `dark` | — | Deep blue canvas with vivid cobalt highlights |
| [`plum-dark`](docs/plum-dark.md) | Plum | `dark` | — | Dark plum canvas with violet and rose accents |
| [`mint-light`](docs/mint-light.md) | Mint | `light` | — | Fresh mint greens on a clean light canvas |
| [`coral-light`](docs/coral-light.md) | Coral | `light` | — | Warm coral and peach on a soft light canvas |
| [`obsidian-dark`](docs/obsidian-dark.md) | Obsidian | `dark` | — | Volcanic black glass with teal highlights |
| [`lagoon-dark`](docs/lagoon-dark.md) | Lagoon | `dark` | — | Deep teal waters with bright cyan accents |
| [`marigold-light`](docs/marigold-light.md) | Marigold | `light` | — | Warm marigold amber on a bright canvas |
| [`orchid-dark`](docs/orchid-dark.md) | Orchid | `dark` | — | Dark canvas with orchid purple and pink |
| [`steel-dark`](docs/steel-dark.md) | Steel | `dark` | — | Cool steel grays with icy blue highlights |
| [`moss-dark`](docs/moss-dark.md) | Moss | `dark` | — | Dark forest canvas with mossy green accents |
| [`tangerine-light`](docs/tangerine-light.md) | Tangerine | `light` | — | Bright tangerine orange on a light canvas |
| [`indigo-dark`](docs/indigo-dark.md) | Indigo | `dark` | — | Deep indigo canvas with violet highlights |
| [`blush-light`](docs/blush-light.md) | Blush | `light` | — | Soft blush pinks on an airy light canvas |
| [`verdant-dark`](docs/verdant-dark.md) | Verdant | `dark` | — | Rich emerald greens on a dark canvas |
| [`crimson-dark`](docs/crimson-dark.md) | Crimson | `dark` | — | Dark canvas with bold crimson accents |
| [`azure-light`](docs/azure-light.md) | Azure | `light` | — | Open sky-blue accents on a bright canvas |
| [`sand-light`](docs/sand-light.md) | Sand | `light` | — | Warm desert sand and beige on light canvas |
| [`velvet-dark`](docs/velvet-dark.md) | Velvet | `dark` | — | Royal purple velvet with warm gold accents |
| [`duet-dark`](docs/duet-dark.md) | Duet Dark | `dark` | `duet-1` | Polarity-flipped ink duet: white pill controls and flat elevated cards on black |
| [`duet-light`](docs/duet-light.md) | Duet Light | `light` | `duet-1` | Black-and-white editorial duet: pill controls, flat 16px cards, ink footer band |
| [`astral-drift-dark`](docs/astral-drift-dark.md) | Astral Drift | `dark` | — | Cyan stars, slow meteors and violet atmospheric depth |
| [`starfall-cobalt-dark`](docs/starfall-cobalt-dark.md) | Starfall Cobalt | `dark` | — | Silver starfall across a deep cobalt sky |
| [`lunar-dust-light`](docs/lunar-dust-light.md) | Lunar Dust | `light` | — | Fine indigo stardust on a pale lunar surface |
| [`solar-sparks-dark`](docs/solar-sparks-dark.md) | Solar Sparks | `dark` | — | Golden sparks and warm solar halos |
| [`comet-trail-dark`](docs/comet-trail-dark.md) | Comet Trail | `dark` | — | Turquoise comet trails above a deep teal field |
| [`celestial-ice-light`](docs/celestial-ice-light.md) | Celestial Ice | `light` | — | Blue ice crystals and soft celestial ripples |
| [`nebula-violet-dark`](docs/nebula-violet-dark.md) | Nebula Violet | `dark` | — | Violet nebula clouds with distant starlight |
| [`meteor-copper-dark`](docs/meteor-copper-dark.md) | Meteor Copper | `dark` | — | Copper meteors crossing a charcoal sky |
| [`matrix-rain-dark`](docs/matrix-rain-dark.md) | Matrix Rain | `dark` | — | Green code rain with a restrained terminal grid |
| [`matrix-amber-dark`](docs/matrix-amber-dark.md) | Matrix Amber | `dark` | — | Amber terminal characters and a warm phosphor glow |
| [`matrix-cyan-dark`](docs/matrix-cyan-dark.md) | Matrix Cyan | `dark` | — | Cyan code streams over a precise blue grid |
| [`matrix-violet-dark`](docs/matrix-violet-dark.md) | Matrix Violet | `dark` | — | Lavender code rain with magenta atmospheric light |
| [`matrix-paper-light`](docs/matrix-paper-light.md) | Matrix Paper | `light` | — | Quiet green code on a readable paper canvas |
| [`matrix-mint-light`](docs/matrix-mint-light.md) | Matrix Mint | `light` | — | Emerald characters drifting across cool mint |
| [`prism-depth-dark`](docs/prism-depth-dark.md) | Prism Depth | `dark` | — | Layered violet and rose prisms with pointer depth |
| [`polaris-parallax-dark`](docs/polaris-parallax-dark.md) | Polaris Parallax | `dark` | — | Polar light ribbons and a sparse distant sky |
| [`reef-parallax-dark`](docs/reef-parallax-dark.md) | Reef Parallax | `dark` | — | Ocean currents, coral light and layered underwater depth |
| [`sunrise-parallax-light`](docs/sunrise-parallax-light.md) | Sunrise Parallax | `light` | — | Peach sunrise ribbons with gentle warm parallax |
| [`petal-parallax-light`](docs/petal-parallax-light.md) | Petal Parallax | `light` | — | Rose and lilac layers floating like soft petals |
| [`dune-parallax-light`](docs/dune-parallax-light.md) | Dune Parallax | `light` | — | Sand-colored contour waves with terracotta depth |
| [`aurora-borealis-dark`](docs/aurora-borealis-dark.md) | Aurora Borealis Dark | `dark` | `aurora-borealis` | Luminous ribbons and distant stars over polar skies (dark) |
| [`aurora-borealis-light`](docs/aurora-borealis-light.md) | Aurora Borealis Light | `light` | `aurora-borealis` | Luminous ribbons and distant stars over polar skies (light) |
| [`firefly-grove-dark`](docs/firefly-grove-dark.md) | Firefly Grove Dark | `dark` | `firefly-grove` | Warm fireflies drifting through soft woodland shadows (dark) |
| [`firefly-grove-light`](docs/firefly-grove-light.md) | Firefly Grove Light | `light` | `firefly-grove` | Warm fireflies drifting through soft woodland shadows (light) |
| [`ocean-depths-dark`](docs/ocean-depths-dark.md) | Ocean Depths Dark | `dark` | `ocean-depths` | Layered ocean currents, rising bubbles and gentle light shafts (dark) |
| [`ocean-depths-light`](docs/ocean-depths-light.md) | Ocean Depths Light | `light` | `ocean-depths` | Layered ocean currents, rising bubbles and gentle light shafts (light) |
| [`forest-canopy-dark`](docs/forest-canopy-dark.md) | Forest Canopy Dark | `dark` | `forest-canopy` | Soft canopy circles and scattered sunlight between layered leaves (dark) |
| [`forest-canopy-light`](docs/forest-canopy-light.md) | Forest Canopy Light | `light` | `forest-canopy` | Soft canopy circles and scattered sunlight between layered leaves (light) |
| [`silver-rain-dark`](docs/silver-rain-dark.md) | Silver Rain Dark | `dark` | `silver-rain` | Slanted silver rainfall, broad ripples and low mist (dark) |
| [`silver-rain-light`](docs/silver-rain-light.md) | Silver Rain Light | `light` | `silver-rain` | Slanted silver rainfall, broad ripples and low mist (light) |
| [`cloud-harbor-dark`](docs/cloud-harbor-dark.md) | Cloud Harbor Dark | `dark` | `cloud-harbor` | Slow cloud banks drifting above a calm open horizon (dark) |
| [`cloud-harbor-light`](docs/cloud-harbor-light.md) | Cloud Harbor Light | `light` | `cloud-harbor` | Slow cloud banks drifting above a calm open horizon (light) |
| [`sakura-breeze-dark`](docs/sakura-breeze-dark.md) | Sakura Breeze Dark | `dark` | `sakura-breeze` | Rose petals and small highlights carried across a spring breeze (dark) |
| [`sakura-breeze-light`](docs/sakura-breeze-light.md) | Sakura Breeze Light | `light` | `sakura-breeze` | Rose petals and small highlights carried across a spring breeze (light) |
| [`autumn-embers-dark`](docs/autumn-embers-dark.md) | Autumn Embers Dark | `dark` | `autumn-embers` | Copper embers rising through layers of warm autumn haze (dark) |
| [`autumn-embers-light`](docs/autumn-embers-light.md) | Autumn Embers Light | `light` | `autumn-embers` | Copper embers rising through layers of warm autumn haze (light) |
| [`glacier-fjord-dark`](docs/glacier-fjord-dark.md) | Glacier Fjord Dark | `dark` | `glacier-fjord` | Icy contours, crystalline geometry and sparse drifting snow (dark) |
| [`glacier-fjord-light`](docs/glacier-fjord-light.md) | Glacier Fjord Light | `light` | `glacier-fjord` | Icy contours, crystalline geometry and sparse drifting snow (light) |
| [`desert-mirage-dark`](docs/desert-mirage-dark.md) | Desert Mirage Dark | `dark` | `desert-mirage` | Sweeping dune contours and fine sand moving in a warm mirage (dark) |
| [`desert-mirage-light`](docs/desert-mirage-light.md) | Desert Mirage Light | `light` | `desert-mirage` | Sweeping dune contours and fine sand moving in a warm mirage (light) |
| [`lavender-mist-dark`](docs/lavender-mist-dark.md) | Lavender Mist Dark | `dark` | `lavender-mist` | Lavender fog, quiet contour waves and distant pearl lights (dark) |
| [`lavender-mist-light`](docs/lavender-mist-light.md) | Lavender Mist Light | `light` | `lavender-mist` | Lavender fog, quiet contour waves and distant pearl lights (light) |
| [`coral-lagoon-dark`](docs/coral-lagoon-dark.md) | Coral Lagoon Dark | `dark` | `coral-lagoon` | Turquoise lagoon currents with coral highlights and rising bubbles (dark) |
| [`coral-lagoon-light`](docs/coral-lagoon-light.md) | Coral Lagoon Light | `light` | `coral-lagoon` | Turquoise lagoon currents with coral highlights and rising bubbles (light) |
| [`bamboo-dawn-dark`](docs/bamboo-dawn-dark.md) | Bamboo Dawn Dark | `dark` | `bamboo-dawn` | Slender bamboo-like shafts with warm dawn light and drifting pollen (dark) |
| [`bamboo-dawn-light`](docs/bamboo-dawn-light.md) | Bamboo Dawn Light | `light` | `bamboo-dawn` | Slender bamboo-like shafts with warm dawn light and drifting pollen (light) |
| [`thunder-horizon-dark`](docs/thunder-horizon-dark.md) | Thunder Horizon Dark | `dark` | `thunder-horizon` | Slow storm clouds and distant rain without flashing effects (dark) |
| [`thunder-horizon-light`](docs/thunder-horizon-light.md) | Thunder Horizon Light | `light` | `thunder-horizon` | Slow storm clouds and distant rain without flashing effects (light) |
| [`crystal-cavern-dark`](docs/crystal-cavern-dark.md) | Crystal Cavern Dark | `dark` | `crystal-cavern` | Faceted grids and luminous mineral trails inside a violet cavern (dark) |
| [`crystal-cavern-light`](docs/crystal-cavern-light.md) | Crystal Cavern Light | `light` | `crystal-cavern` | Faceted grids and luminous mineral trails inside a violet cavern (light) |
| [`lotus-pond-dark`](docs/lotus-pond-dark.md) | Lotus Pond Dark | `dark` | `lotus-pond` | Layered pond ripples, rose reflections and floating water lights (dark) |
| [`lotus-pond-light`](docs/lotus-pond-light.md) | Lotus Pond Light | `light` | `lotus-pond` | Layered pond ripples, rose reflections and floating water lights (light) |
| [`golden-savanna-dark`](docs/golden-savanna-dark.md) | Golden Savanna Dark | `dark` | `golden-savanna` | Golden grass-like trails and warm dust drifting across open plains (dark) |
| [`golden-savanna-light`](docs/golden-savanna-light.md) | Golden Savanna Light | `light` | `golden-savanna` | Golden grass-like trails and warm dust drifting across open plains (light) |
| [`alpine-meadow-dark`](docs/alpine-meadow-dark.md) | Alpine Meadow Dark | `dark` | `alpine-meadow` | Fresh meadow light, small floating seeds and cool mountain contours (dark) |
| [`alpine-meadow-light`](docs/alpine-meadow-light.md) | Alpine Meadow Light | `light` | `alpine-meadow` | Fresh meadow light, small floating seeds and cool mountain contours (light) |
| [`cosmic-tide-dark`](docs/cosmic-tide-dark.md) | Cosmic Tide Dark | `dark` | `cosmic-tide` | Orbital wave fields, fine stars and slow galactic currents (dark) |
| [`cosmic-tide-light`](docs/cosmic-tide-light.md) | Cosmic Tide Light | `light` | `cosmic-tide` | Orbital wave fields, fine stars and slow galactic currents (light) |
| [`paper-lanterns-dark`](docs/paper-lanterns-dark.md) | Paper Lanterns Dark | `dark` | `paper-lanterns` | Warm lantern-like lights ascending through a quiet evening haze (dark) |
| [`paper-lanterns-light`](docs/paper-lanterns-light.md) | Paper Lanterns Light | `light` | `paper-lanterns` | Warm lantern-like lights ascending through a quiet evening haze (light) |
| [`opaline-fog-dark`](docs/opaline-fog-dark.md) | Opaline Fog Dark | `dark` | `opaline-fog` | Soft opal layers in a drifting mist (dark; 2027-inspired) |
| [`opaline-fog-light`](docs/opaline-fog-light.md) | Opaline Fog Light | `light` | `opaline-fog` | Soft opal layers in a drifting mist (light; 2027-inspired) |
| [`chrome-ripple-dark`](docs/chrome-ripple-dark.md) | Chrome Ripple Dark | `dark` | `chrome-ripple` | Polished ripple bands with metallic glints (dark; 2027-inspired) |
| [`chrome-ripple-light`](docs/chrome-ripple-light.md) | Chrome Ripple Light | `light` | `chrome-ripple` | Polished ripple bands with metallic glints (light; 2027-inspired) |
| [`hologram-bloom-dark`](docs/hologram-bloom-dark.md) | Hologram Bloom Dark | `dark` | `hologram-bloom` | Luminous blooms over a fine spatial grid (dark; 2027-inspired) |
| [`hologram-bloom-light`](docs/hologram-bloom-light.md) | Hologram Bloom Light | `light` | `hologram-bloom` | Luminous blooms over a fine spatial grid (light; 2027-inspired) |
| [`iridescent-drift-dark`](docs/iridescent-drift-dark.md) | Iridescent Drift Dark | `dark` | `iridescent-drift` | Translucent colors moving across a quiet field (dark; 2027-inspired) |
| [`iridescent-drift-light`](docs/iridescent-drift-light.md) | Iridescent Drift Light | `light` | `iridescent-drift` | Translucent colors moving across a quiet field (light; 2027-inspired) |
| [`glass-canopy-dark`](docs/glass-canopy-dark.md) | Glass Canopy Dark | `dark` | `glass-canopy` | Refracted forms floating above a soft canopy (dark; 2027-inspired) |
| [`glass-canopy-light`](docs/glass-canopy-light.md) | Glass Canopy Light | `light` | `glass-canopy` | Refracted forms floating above a soft canopy (light; 2027-inspired) |
| [`mycelium-threads-dark`](docs/mycelium-threads-dark.md) | Mycelium Threads Dark | `dark` | `mycelium-threads` | Organic threads crossing a sparse lattice (dark; 2027-inspired) |
| [`mycelium-threads-light`](docs/mycelium-threads-light.md) | Mycelium Threads Light | `light` | `mycelium-threads` | Organic threads crossing a sparse lattice (light; 2027-inspired) |
| [`kelp-drift-dark`](docs/kelp-drift-dark.md) | Kelp Drift Dark | `dark` | `kelp-drift` | Underwater ribbons and suspended light (dark; 2027-inspired) |
| [`kelp-drift-light`](docs/kelp-drift-light.md) | Kelp Drift Light | `light` | `kelp-drift` | Underwater ribbons and suspended light (light; 2027-inspired) |
| [`pollen-field-dark`](docs/pollen-field-dark.md) | Pollen Field Dark | `dark` | `pollen-field` | Warm particles across a spacious field (dark; 2027-inspired) |
| [`pollen-field-light`](docs/pollen-field-light.md) | Pollen Field Light | `light` | `pollen-field` | Warm particles across a spacious field (light; 2027-inspired) |
| [`canyon-strata-dark`](docs/canyon-strata-dark.md) | Canyon Strata Dark | `dark` | `canyon-strata` | Layered contours and mineral trails (dark; 2027-inspired) |
| [`canyon-strata-light`](docs/canyon-strata-light.md) | Canyon Strata Light | `light` | `canyon-strata` | Layered contours and mineral trails (light; 2027-inspired) |
| [`terracotta-current-dark`](docs/terracotta-current-dark.md) | Terracotta Current Dark | `dark` | `terracotta-current` | Earthy currents and rounded clay light (dark; 2027-inspired) |
| [`terracotta-current-light`](docs/terracotta-current-light.md) | Terracotta Current Light | `light` | `terracotta-current` | Earthy currents and rounded clay light (light; 2027-inspired) |
| [`orbit-mist-dark`](docs/orbit-mist-dark.md) | Orbit Mist Dark | `dark` | `orbit-mist` | Faint orbital haze with distant points of light (dark; 2027-inspired) |
| [`orbit-mist-light`](docs/orbit-mist-light.md) | Orbit Mist Light | `light` | `orbit-mist` | Faint orbital haze with distant points of light (light; 2027-inspired) |
| [`quantum-filament-dark`](docs/quantum-filament-dark.md) | Quantum Filament Dark | `dark` | `quantum-filament` | Fine luminous filaments over a technical mesh (dark; 2027-inspired) |
| [`quantum-filament-light`](docs/quantum-filament-light.md) | Quantum Filament Light | `light` | `quantum-filament` | Fine luminous filaments over a technical mesh (light; 2027-inspired) |
| [`synaptic-pulse-dark`](docs/synaptic-pulse-dark.md) | Synaptic Pulse Dark | `dark` | `synaptic-pulse` | Sparse signal nodes across a subtle network (dark; 2027-inspired) |
| [`synaptic-pulse-light`](docs/synaptic-pulse-light.md) | Synaptic Pulse Light | `light` | `synaptic-pulse` | Sparse signal nodes across a subtle network (light; 2027-inspired) |
| [`ultraviolet-silk-dark`](docs/ultraviolet-silk-dark.md) | Ultraviolet Silk Dark | `dark` | `ultraviolet-silk` | Flowing violet folds with fine light trails (dark; 2027-inspired) |
| [`ultraviolet-silk-light`](docs/ultraviolet-silk-light.md) | Ultraviolet Silk Light | `light` | `ultraviolet-silk` | Flowing violet folds with fine light trails (light; 2027-inspired) |
| [`satellite-echo-dark`](docs/satellite-echo-dark.md) | Satellite Echo Dark | `dark` | `satellite-echo` | Quiet radial haze and distant star signals (dark; 2027-inspired) |
| [`satellite-echo-light`](docs/satellite-echo-light.md) | Satellite Echo Light | `light` | `satellite-echo` | Quiet radial haze and distant star signals (light; 2027-inspired) |
| [`contour-mesh-dark`](docs/contour-mesh-dark.md) | Contour Mesh Dark | `dark` | `contour-mesh` | Topographic lines with layered green depth (dark; 2027-inspired) |
| [`contour-mesh-light`](docs/contour-mesh-light.md) | Contour Mesh Light | `light` | `contour-mesh` | Topographic lines with layered green depth (light; 2027-inspired) |
| [`folded-light-dark`](docs/folded-light-dark.md) | Folded Light Dark | `dark` | `folded-light` | Overlapping paper-like planes and light traces (dark; 2027-inspired) |
| [`folded-light-light`](docs/folded-light-light.md) | Folded Light Light | `light` | `folded-light` | Overlapping paper-like planes and light traces (light; 2027-inspired) |
| [`moire-gradient-dark`](docs/moire-gradient-dark.md) | Moire Gradient Dark | `dark` | `moire-gradient` | Restrained interference bands with layered color (dark; 2027-inspired) |
| [`moire-gradient-light`](docs/moire-gradient-light.md) | Moire Gradient Light | `light` | `moire-gradient` | Restrained interference bands with layered color (light; 2027-inspired) |
| [`kinetic-ink-dark`](docs/kinetic-ink-dark.md) | Kinetic Ink Dark | `dark` | `kinetic-ink` | Editorial ink trails moving through soft waves (dark; 2027-inspired) |
| [`kinetic-ink-light`](docs/kinetic-ink-light.md) | Kinetic Ink Light | `light` | `kinetic-ink` | Editorial ink trails moving through soft waves (light; 2027-inspired) |
| [`ceramic-wave-dark`](docs/ceramic-wave-dark.md) | Ceramic Wave Dark | `dark` | `ceramic-wave` | Glazed undulations with rounded highlights (dark; 2027-inspired) |
| [`ceramic-wave-light`](docs/ceramic-wave-light.md) | Ceramic Wave Light | `light` | `ceramic-wave` | Glazed undulations with rounded highlights (light; 2027-inspired) |
| [`saffron-hour-dark`](docs/saffron-hour-dark.md) | Saffron Hour Dark | `dark` | `saffron-hour` | Warm horizon glow over slow ribbons (dark; 2027-inspired) |
| [`saffron-hour-light`](docs/saffron-hour-light.md) | Saffron Hour Light | `light` | `saffron-hour` | Warm horizon glow over slow ribbons (light; 2027-inspired) |
| [`copper-rain-dark`](docs/copper-rain-dark.md) | Copper Rain Dark | `dark` | `copper-rain` | Fine metallic rain and warm drifting sparks (dark; 2027-inspired) |
| [`copper-rain-light`](docs/copper-rain-light.md) | Copper Rain Light | `light` | `copper-rain` | Fine metallic rain and warm drifting sparks (light; 2027-inspired) |
| [`honeycomb-glow-dark`](docs/honeycomb-glow-dark.md) | Honeycomb Glow Dark | `dark` | `honeycomb-glow` | Warm luminous lattice and floating highlights (dark; 2027-inspired) |
| [`honeycomb-glow-light`](docs/honeycomb-glow-light.md) | Honeycomb Glow Light | `light` | `honeycomb-glow` | Warm luminous lattice and floating highlights (light; 2027-inspired) |
| [`warm-clay-dark`](docs/warm-clay-dark.md) | Warm Clay Dark | `dark` | `warm-clay` | Tactile earth layers in gentle parallax (dark; 2027-inspired) |
| [`warm-clay-light`](docs/warm-clay-light.md) | Warm Clay Light | `light` | `warm-clay` | Tactile earth layers in gentle parallax (light; 2027-inspired) |
| [`velvet-spectrum-dark`](docs/velvet-spectrum-dark.md) | Velvet Spectrum Dark | `dark` | `velvet-spectrum` | Low-light color sweep with scattered glints (dark; 2027-inspired) |
| [`velvet-spectrum-light`](docs/velvet-spectrum-light.md) | Velvet Spectrum Light | `light` | `velvet-spectrum` | Low-light color sweep with scattered glints (light; 2027-inspired) |
| [`tidal-glass-dark`](docs/tidal-glass-dark.md) | Tidal Glass Dark | `dark` | `tidal-glass` | Clear tidal swells under drifting glass light (dark) |
| [`tidal-glass-light`](docs/tidal-glass-light.md) | Tidal Glass Light | `light` | `tidal-glass` | Clear tidal swells under drifting glass light (light) |
| [`ember-orchard-dark`](docs/ember-orchard-dark.md) | Ember Orchard Dark | `dark` | `ember-orchard` | Warm orchard dusk with slow embers (dark) |
| [`ember-orchard-light`](docs/ember-orchard-light.md) | Ember Orchard Light | `light` | `ember-orchard` | Warm orchard dusk with slow embers (light) |
| [`nordic-dusk-dark`](docs/nordic-dusk-dark.md) | Nordic Dusk Dark | `dark` | `nordic-dusk` | Cold blue twilight with soft northern haze (dark) |
| [`nordic-dusk-light`](docs/nordic-dusk-light.md) | Nordic Dusk Light | `light` | `nordic-dusk` | Cold blue twilight with soft northern haze (light) |
| [`jade-terrace-dark`](docs/jade-terrace-dark.md) | Jade Terrace Dark | `dark` | `jade-terrace` | Layered jade terraces over a fine lattice (dark) |
| [`jade-terrace-light`](docs/jade-terrace-light.md) | Jade Terrace Light | `light` | `jade-terrace` | Layered jade terraces over a fine lattice (light) |
| [`peach-nebula-dark`](docs/peach-nebula-dark.md) | Peach Nebula Dark | `dark` | `peach-nebula` | Peach clouds and pale stars in slow drift (dark) |
| [`peach-nebula-light`](docs/peach-nebula-light.md) | Peach Nebula Light | `light` | `peach-nebula` | Peach clouds and pale stars in slow drift (light) |
| [`graphite-bloom-dark`](docs/graphite-bloom-dark.md) | Graphite Bloom Dark | `dark` | `graphite-bloom` | Graphite mesh with quiet rose blooms (dark) |
| [`graphite-bloom-light`](docs/graphite-bloom-light.md) | Graphite Bloom Light | `light` | `graphite-bloom` | Graphite mesh with quiet rose blooms (light) |
| [`polar-neon-dark`](docs/polar-neon-dark.md) | Polar Neon Dark | `dark` | `polar-neon` | Icy neon traces over a polar grid (dark) |
| [`polar-neon-light`](docs/polar-neon-light.md) | Polar Neon Light | `light` | `polar-neon` | Icy neon traces over a polar grid (light) |
| [`amethyst-rain-dark`](docs/amethyst-rain-dark.md) | Amethyst Rain Dark | `dark` | `amethyst-rain` | Violet rain through a crystal glow (dark) |
| [`amethyst-rain-light`](docs/amethyst-rain-light.md) | Amethyst Rain Light | `light` | `amethyst-rain` | Violet rain through a crystal glow (light) |
| [`harbor-fog-dark`](docs/harbor-fog-dark.md) | Harbor Fog Dark | `dark` | `harbor-fog` | Harbor mist with slow teal currents (dark) |
| [`harbor-fog-light`](docs/harbor-fog-light.md) | Harbor Fog Light | `light` | `harbor-fog` | Harbor mist with slow teal currents (light) |
| [`citrus-grove-dark`](docs/citrus-grove-dark.md) | Citrus Grove Dark | `dark` | `citrus-grove` | Bright citrus sparks over leafy waves (dark) |
| [`citrus-grove-light`](docs/citrus-grove-light.md) | Citrus Grove Light | `light` | `citrus-grove` | Bright citrus sparks over leafy waves (light) |
| [`rosewood-drift-dark`](docs/rosewood-drift-dark.md) | Rosewood Drift Dark | `dark` | `rosewood-drift` | Rosewood ribbons with amber highlights (dark) |
| [`rosewood-drift-light`](docs/rosewood-drift-light.md) | Rosewood Drift Light | `light` | `rosewood-drift` | Rosewood ribbons with amber highlights (light) |
| [`cobalt-circuit-dark`](docs/cobalt-circuit-dark.md) | Cobalt Circuit Dark | `dark` | `cobalt-circuit` | Cobalt circuitry with fast cyan traces (dark) |
| [`cobalt-circuit-light`](docs/cobalt-circuit-light.md) | Cobalt Circuit Light | `light` | `cobalt-circuit` | Cobalt circuitry with fast cyan traces (light) |
| [`mossy-stone-dark`](docs/mossy-stone-dark.md) | Mossy Stone Dark | `dark` | `mossy-stone` | Moss light over calm stone contours (dark) |
| [`mossy-stone-light`](docs/mossy-stone-light.md) | Mossy Stone Light | `light` | `mossy-stone` | Moss light over calm stone contours (light) |
| [`sunlit-linen-dark`](docs/sunlit-linen-dark.md) | Sunlit Linen Dark | `dark` | `sunlit-linen` | Sunlit linen folds with warm dust (dark) |
| [`sunlit-linen-light`](docs/sunlit-linen-light.md) | Sunlit Linen Light | `light` | `sunlit-linen` | Sunlit linen folds with warm dust (light) |
| [`midnight-orchid-dark`](docs/midnight-orchid-dark.md) | Midnight Orchid Dark | `dark` | `midnight-orchid` | Deep orchid glow under a midnight sky (dark) |
| [`midnight-orchid-light`](docs/midnight-orchid-light.md) | Midnight Orchid Light | `light` | `midnight-orchid` | Deep orchid glow under a midnight sky (light) |
| [`arctic-aurora-dark`](docs/arctic-aurora-dark.md) | Arctic Aurora Dark | `dark` | `arctic-aurora` | Teal and violet curtains over arctic ice (dark) |
| [`arctic-aurora-light`](docs/arctic-aurora-light.md) | Arctic Aurora Light | `light` | `arctic-aurora` | Teal and violet curtains over arctic ice (light) |
| [`rust-mesa-dark`](docs/rust-mesa-dark.md) | Rust Mesa Dark | `dark` | `rust-mesa` | Rust mesas with a cool desert wind (dark) |
| [`rust-mesa-light`](docs/rust-mesa-light.md) | Rust Mesa Light | `light` | `rust-mesa` | Rust mesas with a cool desert wind (light) |
| [`plasma-veil-dark`](docs/plasma-veil-dark.md) | Plasma Veil Dark | `dark` | `plasma-veil` | Pink plasma veil over a cyan lattice (dark) |
| [`plasma-veil-light`](docs/plasma-veil-light.md) | Plasma Veil Light | `light` | `plasma-veil` | Pink plasma veil over a cyan lattice (light) |
| [`pine-smoke-dark`](docs/pine-smoke-dark.md) | Pine Smoke Dark | `dark` | `pine-smoke` | Pine shadows and drifting grey smoke (dark) |
| [`pine-smoke-light`](docs/pine-smoke-light.md) | Pine Smoke Light | `light` | `pine-smoke` | Pine shadows and drifting grey smoke (light) |
| [`lilac-harbor-dark`](docs/lilac-harbor-dark.md) | Lilac Harbor Dark | `dark` | `lilac-harbor` | Lilac water with a pale morning sky (dark) |
| [`lilac-harbor-light`](docs/lilac-harbor-light.md) | Lilac Harbor Light | `light` | `lilac-harbor` | Lilac water with a pale morning sky (light) |
| [`brass-orbit-dark`](docs/brass-orbit-dark.md) | Brass Orbit Dark | `dark` | `brass-orbit` | Brass rings and sparks in slow orbit (dark) |
| [`brass-orbit-light`](docs/brass-orbit-light.md) | Brass Orbit Light | `light` | `brass-orbit` | Brass rings and sparks in slow orbit (light) |
| [`sea-glass-dark`](docs/sea-glass-dark.md) | Sea Glass Dark | `dark` | `sea-glass` | Polished sea glass in green shallows (dark) |
| [`sea-glass-light`](docs/sea-glass-light.md) | Sea Glass Light | `light` | `sea-glass` | Polished sea glass in green shallows (light) |
| [`crimson-tide-dark`](docs/crimson-tide-dark.md) | Crimson Tide Dark | `dark` | `crimson-tide` | Crimson swells with fine red spray (dark) |
| [`crimson-tide-light`](docs/crimson-tide-light.md) | Crimson Tide Light | `light` | `crimson-tide` | Crimson swells with fine red spray (light) |
| [`ink-lagoon-dark`](docs/ink-lagoon-dark.md) | Ink Lagoon Dark | `dark` | `ink-lagoon` | Ink blue lagoon with teal undertow (dark) |
| [`ink-lagoon-light`](docs/ink-lagoon-light.md) | Ink Lagoon Light | `light` | `ink-lagoon` | Ink blue lagoon with teal undertow (light) |
| [`honey-dusk-dark`](docs/honey-dusk-dark.md) | Honey Dusk Dark | `dark` | `honey-dusk` | Honey light fading into violet dusk (dark) |
| [`honey-dusk-light`](docs/honey-dusk-light.md) | Honey Dusk Light | `light` | `honey-dusk` | Honey light fading into violet dusk (light) |
| [`frost-fern-dark`](docs/frost-fern-dark.md) | Frost Fern Dark | `dark` | `frost-fern` | Frosted ferns and cold bright specks (dark) |
| [`frost-fern-light`](docs/frost-fern-light.md) | Frost Fern Light | `light` | `frost-fern` | Frosted ferns and cold bright specks (light) |
| [`magenta-pulse-dark`](docs/magenta-pulse-dark.md) | Magenta Pulse Dark | `dark` | `magenta-pulse` | Magenta pulses across a warm grid (dark) |
| [`magenta-pulse-light`](docs/magenta-pulse-light.md) | Magenta Pulse Light | `light` | `magenta-pulse` | Magenta pulses across a warm grid (light) |
| [`dune-sapphire-dark`](docs/dune-sapphire-dark.md) | Dune Sapphire Dark | `dark` | `dune-sapphire` | Sapphire night over amber dunes (dark) |
| [`dune-sapphire-light`](docs/dune-sapphire-light.md) | Dune Sapphire Light | `light` | `dune-sapphire` | Sapphire night over amber dunes (light) |
| [`willow-stream-dark`](docs/willow-stream-dark.md) | Willow Stream Dark | `dark` | `willow-stream` | Willow greens over a running stream (dark) |
| [`willow-stream-light`](docs/willow-stream-light.md) | Willow Stream Light | `light` | `willow-stream` | Willow greens over a running stream (light) |
| [`opal-ember-dark`](docs/opal-ember-dark.md) | Opal Ember Dark | `dark` | `opal-ember` | Opal haze warmed by distant embers (dark) |
| [`opal-ember-light`](docs/opal-ember-light.md) | Opal Ember Light | `light` | `opal-ember` | Opal haze warmed by distant embers (light) |
| [`velour-night-dark`](docs/velour-night-dark.md) | Velour Night Dark | `dark` | `velour-night` | Velour purple night with rose glow (dark) |
| [`velour-night-light`](docs/velour-night-light.md) | Velour Night Light | `light` | `velour-night` | Velour purple night with rose glow (light) |
| [`basalt-spark-dark`](docs/basalt-spark-dark.md) | Basalt Spark Dark | `dark` | `basalt-spark` | Basalt columns lit by yellow sparks (dark) |
| [`basalt-spark-light`](docs/basalt-spark-light.md) | Basalt Spark Light | `light` | `basalt-spark` | Basalt columns lit by yellow sparks (light) |
| [`clover-field-dark`](docs/clover-field-dark.md) | Clover Field Dark | `dark` | `clover-field` | Clover field with drifting pollen (dark) |
| [`clover-field-light`](docs/clover-field-light.md) | Clover Field Light | `light` | `clover-field` | Clover field with drifting pollen (light) |
| [`nebula-reef-dark`](docs/nebula-reef-dark.md) | Nebula Reef Dark | `dark` | `nebula-reef` | Reef teal crossed by a pink nebula (dark) |
| [`nebula-reef-light`](docs/nebula-reef-light.md) | Nebula Reef Light | `light` | `nebula-reef` | Reef teal crossed by a pink nebula (light) |
| [`quartz-dawn-dark`](docs/quartz-dawn-dark.md) | Quartz Dawn Dark | `dark` | `quartz-dawn` | Rose quartz dawn over a pale sky (dark) |
| [`quartz-dawn-light`](docs/quartz-dawn-light.md) | Quartz Dawn Light | `light` | `quartz-dawn` | Rose quartz dawn over a pale sky (light) |
| [`storm-lantern-dark`](docs/storm-lantern-dark.md) | Storm Lantern Dark | `dark` | `storm-lantern` | Storm rain around a steady amber light (dark) |
| [`storm-lantern-light`](docs/storm-lantern-light.md) | Storm Lantern Light | `light` | `storm-lantern` | Storm rain around a steady amber light (light) |
| [`mulberry-silk-dark`](docs/mulberry-silk-dark.md) | Mulberry Silk Dark | `dark` | `mulberry-silk` | Mulberry silk in long slow folds (dark) |
| [`mulberry-silk-light`](docs/mulberry-silk-light.md) | Mulberry Silk Light | `light` | `mulberry-silk` | Mulberry silk in long slow folds (light) |
| [`tundra-light-dark`](docs/tundra-light-dark.md) | Tundra Light Dark | `dark` | `tundra-light` | Low tundra light over a frozen grid (dark) |
| [`tundra-light-light`](docs/tundra-light-light.md) | Tundra Light Light | `light` | `tundra-light` | Low tundra light over a frozen grid (light) |
| [`papaya-breeze-dark`](docs/papaya-breeze-dark.md) | Papaya Breeze Dark | `dark` | `papaya-breeze` | Papaya glow with a fresh green breeze (dark) |
| [`papaya-breeze-light`](docs/papaya-breeze-light.md) | Papaya Breeze Light | `light` | `papaya-breeze` | Papaya glow with a fresh green breeze (light) |
| [`lapis-thread-dark`](docs/lapis-thread-dark.md) | Lapis Thread Dark | `dark` | `lapis-thread` | Lapis threads woven through fine light (dark) |
| [`lapis-thread-light`](docs/lapis-thread-light.md) | Lapis Thread Light | `light` | `lapis-thread` | Lapis threads woven through fine light (light) |
