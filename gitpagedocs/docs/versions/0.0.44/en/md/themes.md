# Themes and Layouts

Repository search carries the selected theme and light/dark mode into the destination documentation. If that theme is available in the destination catalog, it remains selected. Otherwise the viewer uses the destination documentation's configured default theme and mode.

Themes are JSON templates mapped by `gitpagelayouts/config.json`.

## Strategy options

- Default mode (`npx @gitpagedocs/cli`): use official layouts/templates from the upstream repository.
- Local mode (`npx @gitpagedocs/cli --layoutconfig`): generate and use local templates from your repository.

## Local layout files

- `gitpagelayouts/config.json`
- `gitpagelayouts/templates/*.json`

## Template model

Each template usually includes:

- `id`, `name`, `author`, `version`
- `mode` + dark/light pairing metadata
- `colors`
- `typography`
- `components`
- `animations`

## Runtime behavior

- Active theme is resolved from config/user selection.
- Light/dark toggle resolves paired theme via reference.
- CSS variables are generated from template tokens.
- Runtime includes fallback behavior if a source is unavailable.

## Choose and customize

Select an installed theme through the theme selector or configure `site.defaultTheme` with its exact ID. `defaultThemeMode` sets the initial light/dark mode. With more than one theme installed, the selector has a field that searches them by name.

With `hideThemeSelector: true`, `defaultTheme` fixes the theme family and the theme selector stays hidden. A different theme from the URL, saved storage or another tab cannot replace that family. The light/dark button remains available when the catalog contains a compatible pair. `defaultThemeMode` is the initial fallback; a valid URL mode, saved mode or button selection can choose either supported variant. Mode changes survive navigation and reload. With `false` or the option omitted, readers can also choose another theme family.

Use an installed theme ID and a supported light/dark pair. An absent or invalid default still falls back to the first available theme; a theme without a supported matching pair keeps its available mode.

For your own repository, run the CLI with `--layoutconfig`, then edit the generated template and keep its ID consistent with `gitpagelayouts/config.json`. A route's content and `site.icons` remain independent of the theme catalog. Use `currentColor` for icons that should inherit the active text color, or configure separate dark/light colors with sufficient contrast.

When contributing to Git Page Docs itself, the authoring source is the `gitpagelayouts/source/` folder, a configuration in several files joined through `extends`: `base.json` defines shared values, each `layouts/<family>.json` holds the layouts of one theme family, and `config.json` names those files and holds `fallbackLayoutIds`. A layout does not repeat another one: it names it by its id in `extends` and writes only what differs, and the texts of its `overrides` name the colors of its palette (`{primary}`), so the dark and the light layout of a family share one description of their background. Run `pnpm layouts:sync` to regenerate `gitpagelayouts/config.json`, the templates and the documentation. Direct edits to generated templates can be overwritten by that synchronization.

## A theme of your own

A theme is one JSON file with its colors, its texts, its components and its motion. Make it in the documentation studio, which draws each change at once, or by hand from a copy of a template:

```json
{
  "id": "harbor-dark",
  "name": "Harbor Dark",
  "mode": "dark",
  "supportsLightAndDarkModes": true,
  "supportsLightAndDarkModesReference": "harbor",
  "colors": {
    "background": "#0B1220",
    "cardBackground": "#121C2F",
    "cardBorder": "#2B3A55",
    "text": "#E6EDF7",
    "textSecondary": "#A9B8D0",
    "primary": "#3B82F6",
    "secondary": "#2DD4BF",
    "success": "#34D399",
    "error": "#FB7185"
  },
  "typography": {
    "fontFamily": "Georgia, serif",
    "fontSize": {
      "base": "1.05rem"
    }
  },
  "components": {
    "card": {
      "borderRadius": "10px",
      "padding": "32px"
    },
    "footer": {
      "backgroundColor": "#0E1A30"
    }
  },
  "animations": {
    "transitionDuration": "0.3s",
    "containers": {
      "enabled": true,
      "effect": "rise",
      "duration": 0.6,
      "delay": 0,
      "distance": 24,
      "ease": "soft"
    }
  }
}
```

| Group | What it draws |
| --- | --- |
| `colors` | `background`, `cardBackground` and `cardBorder` are the surfaces; `text` and `textSecondary`, what is read; `primary` and `secondary`, the buttons, the links and what is chosen; `success` and `error`, what went well and what failed, such as a text that was copied or a message of the chat, made lighter or darker where they would not be read on the page |
| `typography` | `fontFamily`, and `fontSize` with `small`, `base`, `medium`, `large` and `xlarge`: from the smallest text to the title of a page |
| `components.header`, `components.footer` | `height`, `backgroundColor` and a line: `borderBottom` for the header and `borderTop` for the footer. The texts of a footer with a background of its own stay readable on it |
| `components.card` | `borderRadius`, `padding` and `boxShadow` of what a content is read on |
| `components.button`, `components.select` | `borderRadius`, `padding`, `border` and `hoverGlow` of a button; a select also has `backgroundColor`, `textAlign`, `iconColor`, `hoverBorderColor`, `focusBorderColor` and `focusGlow` |
| `components.checkbox` | `width`, `height`, `borderRadius`, `accentColor`, `checkMarkColor`, `borderColor` and `hoverBorderColor` of the box of a task in a list |
| `animations` | `transitionDuration` of the controls; `enableGlow`, the light around a control that is pointed at; `enableTypingEffect`, which writes the title of a page letter by letter; `containers`, how the containers enter |
| `backgroundEffects` | The animated background, described below |

The page has a look of its own for the texts, the measures and the controls, and the official templates describe it. An option that says what those templates say keeps that look, and one that says something else is drawn with what it says. A value a stylesheet would not take, such as a text with `;` or `url()`, is left out. The Modern style keeps its own settings for the header, the footer, the cards and the controls.

### How the containers enter

`animations.containers` moves the containers when a page opens. It is off until a theme turns it on:

| Option | Values and behavior |
| --- | --- |
| `enabled` | `true` or `false`; default `false`. |
| `effect` | `rise` (the default) comes from below, `slide` from the left, `zoom` from a smaller size and `fade` only appears. |
| `duration` / `delay` | Seconds: `0.05` to `5`, default `0.6`; and `0` to `5`, default `0`. |
| `distance` | How far it travels, from `0` to `400`, default `24`: pixels for `rise` and `slide`, percent of the size for `zoom`. |
| `ease` | `soft` (the default), `linear`, `easeIn`, `easeOut` or `easeInOut`. |
| `frames` | A movement written frame by frame, in place of `effect` and `distance`. |

### A motion written frame by frame

`frames` writes a movement as a list of 2 to 24 moments. It is accepted by `animations.containers` and by each layer of `backgroundEffects`, where it takes the place of `travel`:

```json
{
  "animations": {
    "containers": {
      "enabled": true,
      "duration": 0.8,
      "frames": [
        {
          "y": 60,
          "scale": 0.94,
          "opacity": 0
        },
        {
          "at": 0.7,
          "y": -8
        },
        {
          "at": 1
        }
      ]
    }
  },
  "backgroundEffects": {
    "enabled": true,
    "layers": [
      {
        "id": "bubbles",
        "kind": "orbs",
        "count": 12,
        "opacity": 0.4,
        "size": {
          "min": 12,
          "max": 48
        },
        "duration": {
          "min": 8,
          "max": 16
        },
        "frames": [
          {
            "y": 20,
            "scale": 0.6,
            "opacity": 0
          },
          {
            "at": 0.5,
            "rotate": 45
          },
          {
            "y": -20,
            "rotate": 90,
            "scale": 0.6,
            "opacity": 0
          }
        ]
      }
    ]
  }
}
```

| Field of a frame | Values and behavior |
| --- | --- |
| `at` | The moment, from `0`, the start, to `1`, the end. Frames that say none are spread evenly. |
| `x`, `y` | How far from its place it is: pixels for a container, and percent of the width and of the height of the screen for a layer (−200 to 200). Default `0`. |
| `rotate` | Degrees, from −1080 to 1080. Default `0`. |
| `scale` | From `0` to `8`; default `1`, its own size. |
| `opacity` | From `0` to `1`; default `1`. In a layer it is a share of the opacity of the layer. |

A list with fewer than two frames is left out, and what it would move goes on as it does without it. A container ends in its own place, whatever its last frame says. Nothing of this moves for a reader who asked for reduced motion.

## Animated backgrounds and 85 paired parallax families

The catalog contains 254 themes: 64 original themes, 20 standalone animated presets and 85 paired parallax families with dark and light variants (170 entries). Earlier themes retain their palettes and components. Existing Matrix Dark and Matrix Light remain unchanged; select **Matrix Rain** for falling characters. The 190 animated presets use native Web Animations for particles and Motion for layer parallax, with no extra runtime dependency.

| ID | Name | Mode | Layers |
| --- | --- | --- | --- |
| `alpine-meadow-dark` | Alpine Meadow Dark | `dark` | `stars` + `waves` + `orbs` |
| `alpine-meadow-light` | Alpine Meadow Light | `light` | `stars` + `waves` + `orbs` |
| `amethyst-rain-dark` | Amethyst Rain Dark | `dark` | `streaks` + `orbs` + `stars` |
| `amethyst-rain-light` | Amethyst Rain Light | `light` | `streaks` + `orbs` + `stars` |
| `arctic-aurora-dark` | Arctic Aurora Dark | `dark` | `waves` + `orbs` + `stars` |
| `arctic-aurora-light` | Arctic Aurora Light | `light` | `waves` + `orbs` + `stars` |
| `astral-drift-dark` | Astral Drift | `dark` | `stars` + `streaks` + `orbs` |
| `aurora-borealis-dark` | Aurora Borealis Dark | `dark` | `orbs` + `waves` + `stars` |
| `aurora-borealis-light` | Aurora Borealis Light | `light` | `orbs` + `waves` + `stars` |
| `autumn-embers-dark` | Autumn Embers Dark | `dark` | `streaks` + `stars` + `orbs` |
| `autumn-embers-light` | Autumn Embers Light | `light` | `streaks` + `stars` + `orbs` |
| `bamboo-dawn-dark` | Bamboo Dawn Dark | `dark` | `streaks` + `orbs` + `stars` |
| `bamboo-dawn-light` | Bamboo Dawn Light | `light` | `streaks` + `orbs` + `stars` |
| `basalt-spark-dark` | Basalt Spark Dark | `dark` | `stars` + `streaks` + `grid` |
| `basalt-spark-light` | Basalt Spark Light | `light` | `stars` + `streaks` + `grid` |
| `brass-orbit-dark` | Brass Orbit Dark | `dark` | `orbs` + `stars` + `grid` |
| `brass-orbit-light` | Brass Orbit Light | `light` | `orbs` + `stars` + `grid` |
| `canyon-strata-dark` | Canyon Strata Dark | `dark` | `waves` + `streaks` + `orbs` |
| `canyon-strata-light` | Canyon Strata Light | `light` | `waves` + `streaks` + `orbs` |
| `celestial-ice-light` | Celestial Ice | `light` | `stars` + `waves` |
| `ceramic-wave-dark` | Ceramic Wave Dark | `dark` | `waves` + `orbs` + `stars` |
| `ceramic-wave-light` | Ceramic Wave Light | `light` | `waves` + `orbs` + `stars` |
| `chrome-ripple-dark` | Chrome Ripple Dark | `dark` | `waves` + `streaks` + `orbs` |
| `chrome-ripple-light` | Chrome Ripple Light | `light` | `waves` + `streaks` + `orbs` |
| `citrus-grove-dark` | Citrus Grove Dark | `dark` | `stars` + `orbs` + `waves` |
| `citrus-grove-light` | Citrus Grove Light | `light` | `stars` + `orbs` + `waves` |
| `cloud-harbor-dark` | Cloud Harbor Dark | `dark` | `orbs` + `waves` |
| `cloud-harbor-light` | Cloud Harbor Light | `light` | `orbs` + `waves` |
| `clover-field-dark` | Clover Field Dark | `dark` | `stars` + `orbs` + `waves` |
| `clover-field-light` | Clover Field Light | `light` | `stars` + `orbs` + `waves` |
| `cobalt-circuit-dark` | Cobalt Circuit Dark | `dark` | `grid` + `streaks` + `orbs` |
| `cobalt-circuit-light` | Cobalt Circuit Light | `light` | `grid` + `streaks` + `orbs` |
| `comet-trail-dark` | Comet Trail | `dark` | `streaks` + `stars` + `grid` |
| `contour-mesh-dark` | Contour Mesh Dark | `dark` | `grid` + `waves` + `orbs` |
| `contour-mesh-light` | Contour Mesh Light | `light` | `grid` + `waves` + `orbs` |
| `copper-rain-dark` | Copper Rain Dark | `dark` | `streaks` + `stars` + `orbs` |
| `copper-rain-light` | Copper Rain Light | `light` | `streaks` + `stars` + `orbs` |
| `coral-lagoon-dark` | Coral Lagoon Dark | `dark` | `orbs` + `waves` + `streaks` |
| `coral-lagoon-light` | Coral Lagoon Light | `light` | `orbs` + `waves` + `streaks` |
| `cosmic-tide-dark` | Cosmic Tide Dark | `dark` | `waves` + `stars` + `orbs` |
| `cosmic-tide-light` | Cosmic Tide Light | `light` | `waves` + `stars` + `orbs` |
| `crimson-tide-dark` | Crimson Tide Dark | `dark` | `waves` + `streaks` + `stars` |
| `crimson-tide-light` | Crimson Tide Light | `light` | `waves` + `streaks` + `stars` |
| `crystal-cavern-dark` | Crystal Cavern Dark | `dark` | `grid` + `streaks` + `stars` |
| `crystal-cavern-light` | Crystal Cavern Light | `light` | `grid` + `streaks` + `stars` |
| `desert-mirage-dark` | Desert Mirage Dark | `dark` | `waves` + `orbs` + `stars` |
| `desert-mirage-light` | Desert Mirage Light | `light` | `waves` + `orbs` + `stars` |
| `dune-parallax-light` | Dune Parallax | `light` | `waves` + `grid` + `orbs` |
| `dune-sapphire-dark` | Dune Sapphire Dark | `dark` | `waves` + `orbs` + `stars` |
| `dune-sapphire-light` | Dune Sapphire Light | `light` | `waves` + `orbs` + `stars` |
| `ember-orchard-dark` | Ember Orchard Dark | `dark` | `orbs` + `stars` + `streaks` |
| `ember-orchard-light` | Ember Orchard Light | `light` | `orbs` + `stars` + `streaks` |
| `firefly-grove-dark` | Firefly Grove Dark | `dark` | `stars` + `orbs` + `waves` |
| `firefly-grove-light` | Firefly Grove Light | `light` | `stars` + `orbs` + `waves` |
| `folded-light-dark` | Folded Light Dark | `dark` | `waves` + `streaks` + `orbs` |
| `folded-light-light` | Folded Light Light | `light` | `waves` + `streaks` + `orbs` |
| `forest-canopy-dark` | Forest Canopy Dark | `dark` | `orbs` + `stars` + `waves` |
| `forest-canopy-light` | Forest Canopy Light | `light` | `orbs` + `stars` + `waves` |
| `frost-fern-dark` | Frost Fern Dark | `dark` | `stars` + `waves` + `orbs` |
| `frost-fern-light` | Frost Fern Light | `light` | `stars` + `waves` + `orbs` |
| `glacier-fjord-dark` | Glacier Fjord Dark | `dark` | `waves` + `grid` + `stars` |
| `glacier-fjord-light` | Glacier Fjord Light | `light` | `waves` + `grid` + `stars` |
| `glass-canopy-dark` | Glass Canopy Dark | `dark` | `waves` + `grid` + `orbs` |
| `glass-canopy-light` | Glass Canopy Light | `light` | `waves` + `grid` + `orbs` |
| `golden-savanna-dark` | Golden Savanna Dark | `dark` | `streaks` + `stars` + `orbs` |
| `golden-savanna-light` | Golden Savanna Light | `light` | `streaks` + `stars` + `orbs` |
| `graphite-bloom-dark` | Graphite Bloom Dark | `dark` | `grid` + `orbs` + `stars` |
| `graphite-bloom-light` | Graphite Bloom Light | `light` | `grid` + `orbs` + `stars` |
| `harbor-fog-dark` | Harbor Fog Dark | `dark` | `orbs` + `waves` + `streaks` |
| `harbor-fog-light` | Harbor Fog Light | `light` | `orbs` + `waves` + `streaks` |
| `hologram-bloom-dark` | Hologram Bloom Dark | `dark` | `orbs` + `grid` + `stars` |
| `hologram-bloom-light` | Hologram Bloom Light | `light` | `orbs` + `grid` + `stars` |
| `honey-dusk-dark` | Honey Dusk Dark | `dark` | `orbs` + `waves` + `stars` |
| `honey-dusk-light` | Honey Dusk Light | `light` | `orbs` + `waves` + `stars` |
| `honeycomb-glow-dark` | Honeycomb Glow Dark | `dark` | `grid` + `orbs` + `stars` |
| `honeycomb-glow-light` | Honeycomb Glow Light | `light` | `grid` + `orbs` + `stars` |
| `ink-lagoon-dark` | Ink Lagoon Dark | `dark` | `waves` + `orbs` + `streaks` |
| `ink-lagoon-light` | Ink Lagoon Light | `light` | `waves` + `orbs` + `streaks` |
| `iridescent-drift-dark` | Iridescent Drift Dark | `dark` | `orbs` + `waves` + `stars` |
| `iridescent-drift-light` | Iridescent Drift Light | `light` | `orbs` + `waves` + `stars` |
| `jade-terrace-dark` | Jade Terrace Dark | `dark` | `waves` + `grid` + `orbs` |
| `jade-terrace-light` | Jade Terrace Light | `light` | `waves` + `grid` + `orbs` |
| `kelp-drift-dark` | Kelp Drift Dark | `dark` | `waves` + `orbs` + `streaks` |
| `kelp-drift-light` | Kelp Drift Light | `light` | `waves` + `orbs` + `streaks` |
| `kinetic-ink-dark` | Kinetic Ink Dark | `dark` | `streaks` + `waves` + `orbs` |
| `kinetic-ink-light` | Kinetic Ink Light | `light` | `streaks` + `waves` + `orbs` |
| `lapis-thread-dark` | Lapis Thread Dark | `dark` | `grid` + `streaks` + `stars` |
| `lapis-thread-light` | Lapis Thread Light | `light` | `grid` + `streaks` + `stars` |
| `lavender-mist-dark` | Lavender Mist Dark | `dark` | `orbs` + `waves` + `stars` |
| `lavender-mist-light` | Lavender Mist Light | `light` | `orbs` + `waves` + `stars` |
| `lilac-harbor-dark` | Lilac Harbor Dark | `dark` | `waves` + `stars` + `orbs` |
| `lilac-harbor-light` | Lilac Harbor Light | `light` | `waves` + `stars` + `orbs` |
| `lotus-pond-dark` | Lotus Pond Dark | `dark` | `waves` + `orbs` + `stars` |
| `lotus-pond-light` | Lotus Pond Light | `light` | `waves` + `orbs` + `stars` |
| `lunar-dust-light` | Lunar Dust | `light` | `stars` + `orbs` |
| `magenta-pulse-dark` | Magenta Pulse Dark | `dark` | `streaks` + `grid` + `orbs` |
| `magenta-pulse-light` | Magenta Pulse Light | `light` | `streaks` + `grid` + `orbs` |
| `matrix-amber-dark` | Matrix Amber | `dark` | `matrix` + `orbs` |
| `matrix-cyan-dark` | Matrix Cyan | `dark` | `matrix` + `grid` + `stars` |
| `matrix-mint-light` | Matrix Mint | `light` | `matrix` + `waves` |
| `matrix-paper-light` | Matrix Paper | `light` | `matrix` + `grid` |
| `matrix-rain-dark` | Matrix Rain | `dark` | `matrix` + `grid` |
| `matrix-violet-dark` | Matrix Violet | `dark` | `matrix` + `orbs` |
| `meteor-copper-dark` | Meteor Copper | `dark` | `streaks` + `stars` |
| `midnight-orchid-dark` | Midnight Orchid Dark | `dark` | `orbs` + `stars` + `waves` |
| `midnight-orchid-light` | Midnight Orchid Light | `light` | `orbs` + `stars` + `waves` |
| `moire-gradient-dark` | Moire Gradient Dark | `dark` | `grid` + `waves` + `orbs` |
| `moire-gradient-light` | Moire Gradient Light | `light` | `grid` + `waves` + `orbs` |
| `mossy-stone-dark` | Mossy Stone Dark | `dark` | `orbs` + `waves` + `stars` |
| `mossy-stone-light` | Mossy Stone Light | `light` | `orbs` + `waves` + `stars` |
| `mulberry-silk-dark` | Mulberry Silk Dark | `dark` | `waves` + `streaks` + `orbs` |
| `mulberry-silk-light` | Mulberry Silk Light | `light` | `waves` + `streaks` + `orbs` |
| `mycelium-threads-dark` | Mycelium Threads Dark | `dark` | `grid` + `streaks` + `orbs` |
| `mycelium-threads-light` | Mycelium Threads Light | `light` | `grid` + `streaks` + `orbs` |
| `nebula-reef-dark` | Nebula Reef Dark | `dark` | `orbs` + `waves` + `stars` |
| `nebula-reef-light` | Nebula Reef Light | `light` | `orbs` + `waves` + `stars` |
| `nebula-violet-dark` | Nebula Violet | `dark` | `orbs` + `stars` + `waves` |
| `nordic-dusk-dark` | Nordic Dusk Dark | `dark` | `orbs` + `waves` + `stars` |
| `nordic-dusk-light` | Nordic Dusk Light | `light` | `orbs` + `waves` + `stars` |
| `ocean-depths-dark` | Ocean Depths Dark | `dark` | `waves` + `orbs` + `streaks` |
| `ocean-depths-light` | Ocean Depths Light | `light` | `waves` + `orbs` + `streaks` |
| `opal-ember-dark` | Opal Ember Dark | `dark` | `orbs` + `stars` + `waves` |
| `opal-ember-light` | Opal Ember Light | `light` | `orbs` + `stars` + `waves` |
| `opaline-fog-dark` | Opaline Fog Dark | `dark` | `orbs` + `waves` + `stars` |
| `opaline-fog-light` | Opaline Fog Light | `light` | `orbs` + `waves` + `stars` |
| `orbit-mist-dark` | Orbit Mist Dark | `dark` | `orbs` + `stars` + `waves` |
| `orbit-mist-light` | Orbit Mist Light | `light` | `orbs` + `stars` + `waves` |
| `papaya-breeze-dark` | Papaya Breeze Dark | `dark` | `orbs` + `stars` + `waves` |
| `papaya-breeze-light` | Papaya Breeze Light | `light` | `orbs` + `stars` + `waves` |
| `paper-lanterns-dark` | Paper Lanterns Dark | `dark` | `orbs` + `streaks` + `waves` |
| `paper-lanterns-light` | Paper Lanterns Light | `light` | `orbs` + `streaks` + `waves` |
| `peach-nebula-dark` | Peach Nebula Dark | `dark` | `orbs` + `stars` + `waves` |
| `peach-nebula-light` | Peach Nebula Light | `light` | `orbs` + `stars` + `waves` |
| `petal-parallax-light` | Petal Parallax | `light` | `orbs` + `waves` + `stars` |
| `pine-smoke-dark` | Pine Smoke Dark | `dark` | `streaks` + `orbs` + `waves` |
| `pine-smoke-light` | Pine Smoke Light | `light` | `streaks` + `orbs` + `waves` |
| `plasma-veil-dark` | Plasma Veil Dark | `dark` | `orbs` + `grid` + `stars` |
| `plasma-veil-light` | Plasma Veil Light | `light` | `orbs` + `grid` + `stars` |
| `polar-neon-dark` | Polar Neon Dark | `dark` | `streaks` + `grid` + `stars` |
| `polar-neon-light` | Polar Neon Light | `light` | `streaks` + `grid` + `stars` |
| `polaris-parallax-dark` | Polaris Parallax | `dark` | `waves` + `stars` + `orbs` |
| `pollen-field-dark` | Pollen Field Dark | `dark` | `stars` + `orbs` + `streaks` |
| `pollen-field-light` | Pollen Field Light | `light` | `stars` + `orbs` + `streaks` |
| `prism-depth-dark` | Prism Depth | `dark` | `orbs` + `grid` + `waves` |
| `quantum-filament-dark` | Quantum Filament Dark | `dark` | `streaks` + `grid` + `stars` |
| `quantum-filament-light` | Quantum Filament Light | `light` | `streaks` + `grid` + `stars` |
| `quartz-dawn-dark` | Quartz Dawn Dark | `dark` | `waves` + `orbs` + `stars` |
| `quartz-dawn-light` | Quartz Dawn Light | `light` | `waves` + `orbs` + `stars` |
| `reef-parallax-dark` | Reef Parallax | `dark` | `waves` + `orbs` |
| `rosewood-drift-dark` | Rosewood Drift Dark | `dark` | `waves` + `orbs` + `stars` |
| `rosewood-drift-light` | Rosewood Drift Light | `light` | `waves` + `orbs` + `stars` |
| `rust-mesa-dark` | Rust Mesa Dark | `dark` | `waves` + `streaks` + `orbs` |
| `rust-mesa-light` | Rust Mesa Light | `light` | `waves` + `streaks` + `orbs` |
| `saffron-hour-dark` | Saffron Hour Dark | `dark` | `orbs` + `waves` + `stars` |
| `saffron-hour-light` | Saffron Hour Light | `light` | `orbs` + `waves` + `stars` |
| `sakura-breeze-dark` | Sakura Breeze Dark | `dark` | `orbs` + `stars` + `waves` |
| `sakura-breeze-light` | Sakura Breeze Light | `light` | `orbs` + `stars` + `waves` |
| `satellite-echo-dark` | Satellite Echo Dark | `dark` | `orbs` + `stars` + `stars` |
| `satellite-echo-light` | Satellite Echo Light | `light` | `orbs` + `stars` + `stars` |
| `sea-glass-dark` | Sea Glass Dark | `dark` | `orbs` + `waves` + `stars` |
| `sea-glass-light` | Sea Glass Light | `light` | `orbs` + `waves` + `stars` |
| `silver-rain-dark` | Silver Rain Dark | `dark` | `streaks` + `waves` + `orbs` |
| `silver-rain-light` | Silver Rain Light | `light` | `streaks` + `waves` + `orbs` |
| `solar-sparks-dark` | Solar Sparks | `dark` | `streaks` + `orbs` + `stars` |
| `starfall-cobalt-dark` | Starfall Cobalt | `dark` | `stars` + `streaks` |
| `storm-lantern-dark` | Storm Lantern Dark | `dark` | `streaks` + `orbs` + `stars` |
| `storm-lantern-light` | Storm Lantern Light | `light` | `streaks` + `orbs` + `stars` |
| `sunlit-linen-dark` | Sunlit Linen Dark | `dark` | `waves` + `stars` + `orbs` |
| `sunlit-linen-light` | Sunlit Linen Light | `light` | `waves` + `stars` + `orbs` |
| `sunrise-parallax-light` | Sunrise Parallax | `light` | `waves` + `orbs` |
| `synaptic-pulse-dark` | Synaptic Pulse Dark | `dark` | `orbs` + `grid` + `stars` |
| `synaptic-pulse-light` | Synaptic Pulse Light | `light` | `orbs` + `grid` + `stars` |
| `terracotta-current-dark` | Terracotta Current Dark | `dark` | `waves` + `orbs` + `stars` |
| `terracotta-current-light` | Terracotta Current Light | `light` | `waves` + `orbs` + `stars` |
| `thunder-horizon-dark` | Thunder Horizon Dark | `dark` | `orbs` + `streaks` + `waves` |
| `thunder-horizon-light` | Thunder Horizon Light | `light` | `orbs` + `streaks` + `waves` |
| `tidal-glass-dark` | Tidal Glass Dark | `dark` | `waves` + `orbs` + `stars` |
| `tidal-glass-light` | Tidal Glass Light | `light` | `waves` + `orbs` + `stars` |
| `tundra-light-dark` | Tundra Light Dark | `dark` | `grid` + `waves` + `stars` |
| `tundra-light-light` | Tundra Light Light | `light` | `grid` + `waves` + `stars` |
| `ultraviolet-silk-dark` | Ultraviolet Silk Dark | `dark` | `waves` + `streaks` + `orbs` |
| `ultraviolet-silk-light` | Ultraviolet Silk Light | `light` | `waves` + `streaks` + `orbs` |
| `velour-night-dark` | Velour Night Dark | `dark` | `orbs` + `waves` + `stars` |
| `velour-night-light` | Velour Night Light | `light` | `orbs` + `waves` + `stars` |
| `velvet-spectrum-dark` | Velvet Spectrum Dark | `dark` | `waves` + `stars` + `orbs` |
| `velvet-spectrum-light` | Velvet Spectrum Light | `light` | `waves` + `stars` + `orbs` |
| `warm-clay-dark` | Warm Clay Dark | `dark` | `orbs` + `waves` + `stars` |
| `warm-clay-light` | Warm Clay Light | `light` | `orbs` + `waves` + `stars` |
| `willow-stream-dark` | Willow Stream Dark | `dark` | `waves` + `streaks` + `orbs` |
| `willow-stream-light` | Willow Stream Light | `light` | `waves` + `streaks` + `orbs` |

### Switch a family between dark and light

Choose a paired theme such as `aurora-borealis-dark`, then use the existing light/dark control to switch to `aurora-borealis-light`. The earlier 20 families cover auroras, fireflies, ocean currents, forests, rainfall, clouds, sakura, embers, glaciers, dunes, mist, lagoons, bamboo, storm horizons, crystals, ponds, savannas, meadows, cosmic tides and lanterns. Each pair shares its composition and deterministic seed, with a separate readable palette and softer effects in light mode. Both modes enable pointer and scroll parallax by default.

The 25 new 2027-inspired families explore opaline fog, chrome ripples, holographic blooms, mycelium threads, contour meshes, warm clay and velvet spectra. The table above lists every animated theme ID and layer composition.

Pairing is declared in the catalog: both entries use `supportsLightAndDarkModes: true` and the same `supportsLightAndDarkModesReference` (for example, `aurora-borealis`), with different `mode` values. IDs end in `-dark` or `-light`; older standalone presets are not silently paired or replaced. A per-theme override targets one exact ID, so configure both IDs when a family needs the same custom override.

### Configure everything in JSON

No JavaScript edits are needed. Select a preset with `site.defaultTheme` or the theme selector. A template's optional top-level `backgroundEffects` defines its background. In `gitpagedocs/config.json`, `site.backgroundEffects` controls all backgrounds and customizes individual themes:

```json
{
  "site": {
    "defaultTheme": "matrix-rain-dark",
    "backgroundEffects": {
      "enabled": true,
      "overrides": {
        "animation": {
          "speed": 0.6
        },
        "parallax": {
          "enabled": false
        },
        "accessibility": {
          "showPauseButton": true
        }
      },
      "themes": {
        "matrix-rain-dark": {
          "layers": [
            {
              "id": "code",
              "kind": "matrix",
              "count": 12,
              "colors": [
                "#4ADE80",
                "#BEF264"
              ],
              "opacity": 0.22,
              "size": {
                "min": 13,
                "max": 17
              },
              "duration": {
                "min": 20,
                "max": 36
              },
              "travel": {
                "x": 0,
                "y": 115
              },
              "characters": "0123456789ABCDEF",
              "rows": 16,
              "seed": 1049
            }
          ]
        }
      }
    },
    "icons": {
      "backgroundAnimationPause": {
        "reactIcon": true,
        "tag": "FiPause",
        "size": "22px",
        "colorDark": "currentColor",
        "colorLight": "currentColor"
      },
      "backgroundAnimationResume": {
        "reactIcon": true,
        "tag": "FiPlay",
        "size": "22px",
        "colorDark": "currentColor",
        "colorLight": "currentColor"
      }
    }
  }
}
```

Resolution order is template → `site.backgroundEffects.overrides` → `site.backgroundEffects.themes[themeId]`. Nested settings merge; `layers` replaces the entire layer array, so include every layer you want to keep. The example replaces Matrix Rain's grid and character layers with one custom character layer. Other themes retain their layers and receive only the global speed/parallax overrides.

- Set `site.backgroundEffects.enabled: false` to turn off every background. A per-theme `enabled: true` cannot bypass this master switch.
- Set `themes[themeId].enabled: false` to disable one theme's background.
- Set `animation.enabled: false` and `parallax.enabled: false` for a static background. `animation.speed` multiplies movement speed; smaller values are slower.
- Change `count`, `colors`, `size`, `duration` and `opacity` inside a layer to adjust density, palette, scale, timing and visibility. A count of zero removes that layer.
- Themes without `backgroundEffects` remain static unless you explicitly supply an enabled background and valid layers through these settings.

### Control density on narrow screens

`backgroundEffects.performance.mode` accepts `auto` or `full`, with the same template → global overrides → theme overrides precedence. Presets default to `auto`: the whole background shares a budget of 8 particles at widths of at least 768 CSS pixels, or 4 below 768. Every nonempty layer retains at least one particle, so a custom background with more layers than the budget keeps that minimum. The remaining budget is distributed deterministically according to layer counts. `full` displays every configured particle. Colors, shapes, trajectories, blur/glow, speed and deterministic seeds are unchanged.

For example, add `"performance": { "mode": "full" }` inside `site.backgroundEffects.overrides` to keep full density everywhere, or inside `site.backgroundEffects.themes[themeId]` for one theme. An explicit `layers` override without a performance mode preserves its configured counts with `full`; choose `auto` explicitly to reduce custom layers too. The 12-character Matrix layer above therefore retains its full count.

Particles omitted by `auto` remain mounted but hidden. Their native animation is created only when they first become visible; previously initialized animations pause and retain their phase after resizing. This reduces startup work as well as visible density, without changing movement speed. Pointer, scroll and resize events share at most one pending animation-frame update for parallax; idle input does not start a continuous polling loop. Pause, reduced-motion and hidden-tab protections remain effective in both modes. Test animation and scrolling at the intended viewport; the setting does not promise a specific frame rate on every device.

### Pause from the navigation menu

The pause/resume control sits beside the navigation lock in the documentation menu, including the collapsed sidebar and mobile menu. Search pages expose it in their header. A manual pause remains active when opening or closing menus and when changing themes; use Resume to continue. Reduced-motion and hidden-tab protections still take precedence.

`site.backgroundEffects.overrides.accessibility.showPauseButton` defaults explicitly to `true`. Set it to `false` to hide the control only; this does not stop animation. Disable all backgrounds with the master `site.backgroundEffects.enabled: false`. Customize `site.icons.backgroundAnimationPause` (`FiPause`) and `backgroundAnimationResume` (`FiPlay`) independently using `reactIcon`, `tag`, `size`, `colorDark` and `colorLight`. The defaults are icons, 22px and `currentColor`; `reactIcon: false` shows localized action text while retaining the accessible name.

### Background and layer fields

| Field | Meaning and accepted range |
| --- | --- |
| `enabled`, `surface`, `opacity` | Enable the background, choose its CSS color/gradient, and set total opacity from 0 to 1 |
| `animation.enabled`, `animation.speed` | Enable automatic movement; speed multiplier from 0.05 to 4 |
| `performance.mode` | `auto` adapts visible density to the viewport; `full` preserves every configured particle |
| `parallax.enabled` | Enable pointer/scroll depth independently of automatic movement |
| `parallax.pointer`, `parallax.scroll` | Pointer displacement from 0 to 80 px; scroll ratio from 0 to 0.3 |
| `accessibility.reducedMotion` | `static` retains a still composition; `hide` hides it when reduced motion is requested |
| `accessibility.showPauseButton` | Show the visitor's pause/resume control; enabled in every new preset |
| `layers[].id`, `kind` | Unique layer ID and one of `stars`, `streaks`, `matrix`, `orbs`, `grid`, `waves` |
| `count`, `colors`, `opacity` | 0–80 elements, up to 8 CSS colors, and layer opacity 0–1 |
| `size.min/max`, `duration.min/max` | Size range in px (0.5–800), duration range in seconds (2–120) |
| `travel.x/y`, `position.x/y` | Travel in vw/vh (−200–200); initial percentage offsets (−100–100) |
| `blur`, `glow`, `rotation`, `depth` | Blur/glow 0–80 px, rotation −360–360 degrees, parallax depth 0–2 |
| `length` | Streak length from 1 to 500 px |
| `characters`, `rows` | Matrix alphabet and 1–48 characters per column |
| `seed` | Integer 0–2147483647 for a repeatable particle arrangement |

At most 8 layers and 200 configured elements are used. Invalid layer kinds/IDs and duplicate IDs are ignored; finite numbers outside their range are clamped, and invalid numeric values use defaults. Lower counts, smaller blur and slower movement are useful on modest devices. Keep text and controls readable over the background, and retain the pause control for continuously moving presets. Reduced-motion preferences apply even when animation is enabled in JSON.

Colors accept CSS values such as hex, `rgb(...)` or `var(--primary)`. An omitted/empty color list falls back to `var(--primary)` and `var(--secondary)`, following the active palette. Text fields are trimmed and limited to 2048 characters; reversed min/max ranges are ordered automatically. Counts, rows and seeds become integers. An enabled background needs at least one valid layer; absent automatic-animation/parallax settings default to enabled for that background.

### Authoring and compatibility

In this repository, add a preset to the file of its family in `gitpagelayouts/source/layouts/`, with its metadata, colors and `overrides.backgroundEffects`. A background is described once for a family: a text of `overrides` names a color of the palette as `{primary}`, or as `{primary|0.5}` for a transparency, and the second layout of the family names the first one by its id in `extends` and writes only what differs, as the opacity of a layer. `pnpm run layouts:sync` joins the files into `gitpagelayouts/config.json`, expands the template, documents the preset and compiles the same background/palette into package-local CLI data. Do not edit `cli/data/animated-layouts.mjs` directly. The generated template uses top-level `backgroundEffects`, not a field inside `animations`.

The official catalog and `npx @gitpagedocs/cli --layoutconfig` expose the same 254 themes, including all 190 animated presets. Existing configurations and all 174 previously shipped themes keep working. Older viewers without background support still use the template's ordinary colors and components.

The development server and the build show the `gitpagelayouts/` of the checkout before the official layouts, so a change can be previewed before it is published. When one of those files is missing or broken, the official layouts are shown and a message names the file.

> Version: 0.0.44
