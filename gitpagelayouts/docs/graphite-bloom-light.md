# Graphite Bloom Light

Graphite mesh with quiet rose blooms (light)

| Field | Value |
| --- | --- |
| Id | `graphite-bloom-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/graphite-bloom-light.json`](../templates/graphite-bloom-light.json) |
| Light/dark pairing | Paired light/dark group: `graphite-bloom` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F7FB` |
| `primary` | `#4E6888` |
| `secondary` | `#AE2971` |
| `text` | `#1A202E` |
| `textSecondary` | `#4A515E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4DBE8` |
| `error` | `#B91C1C` |
| `success` | `#147C3B` |

## Typography

- Font family: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif`

| Size token | Value |
| --- | --- |
| `small` | `0.875rem` |
| `base` | `1rem` |
| `medium` | `1.125rem` |
| `large` | `1.25rem` |
| `xlarge` | `2rem` |

## Animated background

This preset uses Motion for decorative depth and continuous movement. It respects reduced-motion preferences and includes a pause/resume control. Its palette and content remain usable without animation.

| Layer | Kind | Count | Colors |
| --- | --- | --- | --- |
| `graphite-bloom-grid-1` | `grid` | 1 | `#4E6888`, `#AE2971` |
| `graphite-bloom-orbs-2` | `orbs` | 3 | `#4E6888`, `#AE2971` |
| `graphite-bloom-stars-3` | `stars` | 13 | `#4E6888`, `#AE2971` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 18%, #FFFFFF 0%, #F5F7FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.66
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.059
  },
  "performance": {
    "mode": "auto"
  },
  "accessibility": {
    "reducedMotion": "static",
    "showPauseButton": true
  },
  "layers": [
    {
      "id": "graphite-bloom-grid-1",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#4E6888",
        "#AE2971"
      ],
      "opacity": 0.058,
      "size": {
        "min": 54,
        "max": 64
      },
      "duration": {
        "min": 73,
        "max": 103
      },
      "travel": {
        "x": 4,
        "y": 5
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -2,
      "depth": 0.45,
      "seed": 203500
    },
    {
      "id": "graphite-bloom-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#4E6888",
        "#AE2971"
      ],
      "opacity": 0.128,
      "size": {
        "min": 234,
        "max": 442
      },
      "duration": {
        "min": 46,
        "max": 69
      },
      "travel": {
        "x": 10,
        "y": 0
      },
      "position": {
        "x": 2,
        "y": 13
      },
      "blur": 53,
      "glow": 0,
      "rotation": 0,
      "depth": 1,
      "seed": 203519
    },
    {
      "id": "graphite-bloom-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#4E6888",
        "#AE2971"
      ],
      "opacity": 0.275,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 57,
        "max": 86
      },
      "travel": {
        "x": 14,
        "y": -5
      },
      "position": {
        "x": -9,
        "y": 18
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.56,
      "seed": 203538
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "graphite-bloom-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=graphite-bloom-light`.
