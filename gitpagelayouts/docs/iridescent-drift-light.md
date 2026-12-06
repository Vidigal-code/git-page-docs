# Iridescent Drift Light

Translucent colors moving across a quiet field (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `iridescent-drift-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/iridescent-drift-light.json`](../templates/iridescent-drift-light.json) |
| Light/dark pairing | Paired light/dark group: `iridescent-drift` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF6FA` |
| `primary` | `#087B96` |
| `secondary` | `#BD4264` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#C4DFE6` |
| `error` | `#B91C1C` |
| `success` | `#15803D` |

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
| `iridescent-drift-orbs-1` | `orbs` | 5 | `#087B96`, `#BD4264` |
| `iridescent-drift-waves-2` | `waves` | 2 | `#BD4264` |
| `iridescent-drift-stars-3` | `stars` | 9 | `#087B96` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 72% 22%, #F8EEF3 0%, #FBF6FA 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.52
  },
  "parallax": {
    "enabled": true,
    "pointer": 18,
    "scroll": 0.055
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
      "id": "iridescent-drift-orbs-1",
      "kind": "orbs",
      "count": 5,
      "colors": [
        "#087B96",
        "#BD4264"
      ],
      "opacity": 0.136,
      "size": {
        "min": 190,
        "max": 390
      },
      "duration": {
        "min": 50,
        "max": 80
      },
      "travel": {
        "x": 20,
        "y": 12
      },
      "position": {
        "x": -10,
        "y": -8
      },
      "blur": 48,
      "glow": 0,
      "rotation": 0,
      "depth": 0.7,
      "seed": 203000
    },
    {
      "id": "iridescent-drift-waves-2",
      "kind": "waves",
      "count": 2,
      "colors": [
        "#BD4264"
      ],
      "opacity": 0.105,
      "size": {
        "min": 430,
        "max": 660
      },
      "duration": {
        "min": 65,
        "max": 96
      },
      "travel": {
        "x": -12,
        "y": -4
      },
      "position": {
        "x": 10,
        "y": 15
      },
      "blur": 0,
      "glow": 0,
      "rotation": 20,
      "depth": 1.4,
      "seed": 203019
    },
    {
      "id": "iridescent-drift-stars-3",
      "kind": "stars",
      "count": 9,
      "colors": [
        "#087B96"
      ],
      "opacity": 0.236,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 75,
        "max": 102
      },
      "travel": {
        "x": 5,
        "y": -9
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.35,
      "seed": 203038
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "iridescent-drift-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=iridescent-drift-light`.
