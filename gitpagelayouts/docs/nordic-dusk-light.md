# Nordic Dusk Light

Cold blue twilight with soft northern haze (light)

| Field | Value |
| --- | --- |
| Id | `nordic-dusk-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/nordic-dusk-light.json`](../templates/nordic-dusk-light.json) |
| Light/dark pairing | Paired light/dark group: `nordic-dusk` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F6FB` |
| `primary` | `#2940AE` |
| `secondary` | `#247399` |
| `text` | `#1A1E2E` |
| `textSecondary` | `#4A4E5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4D8E8` |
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
| `nordic-dusk-orbs-1` | `orbs` | 4 | `#2940AE`, `#247399` |
| `nordic-dusk-waves-2` | `waves` | 3 | `#2940AE`, `#247399` |
| `nordic-dusk-stars-3` | `stars` | 15 | `#2940AE`, `#247399` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 22% 10%, #FFFFFF 0%, #F5F6FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.5
  },
  "parallax": {
    "enabled": true,
    "pointer": 13,
    "scroll": 0.053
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
      "id": "nordic-dusk-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#2940AE",
        "#247399"
      ],
      "opacity": 0.128,
      "size": {
        "min": 250,
        "max": 428
      },
      "duration": {
        "min": 44,
        "max": 75
      },
      "travel": {
        "x": 15,
        "y": 11
      },
      "position": {
        "x": 35,
        "y": -2
      },
      "blur": 45,
      "glow": 0,
      "rotation": 0,
      "depth": 0.84,
      "seed": 203200
    },
    {
      "id": "nordic-dusk-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#2940AE",
        "#247399"
      ],
      "opacity": 0.102,
      "size": {
        "min": 334,
        "max": 640
      },
      "duration": {
        "min": 48,
        "max": 88
      },
      "travel": {
        "x": 9,
        "y": 8
      },
      "position": {
        "x": 10,
        "y": 13
      },
      "blur": 0,
      "glow": 1,
      "rotation": 5,
      "depth": 0.59,
      "seed": 203219
    },
    {
      "id": "nordic-dusk-stars-3",
      "kind": "stars",
      "count": 15,
      "colors": [
        "#2940AE",
        "#247399"
      ],
      "opacity": 0.237,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 54,
        "max": 90
      },
      "travel": {
        "x": 20,
        "y": -13
      },
      "position": {
        "x": -8,
        "y": 19
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.65,
      "seed": 203238
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "nordic-dusk-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=nordic-dusk-light`.
