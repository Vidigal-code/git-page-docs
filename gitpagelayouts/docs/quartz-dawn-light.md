# Quartz Dawn Light

Rose quartz dawn over a pale sky (light)

| Field | Value |
| --- | --- |
| Id | `quartz-dawn-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/quartz-dawn-light.json`](../templates/quartz-dawn-light.json) |
| Light/dark pairing | Paired light/dark group: `quartz-dawn` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF5F7` |
| `primary` | `#AE2971` |
| `secondary` | `#247399` |
| `text` | `#2E1A22` |
| `textSecondary` | `#5E4A52` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8D4DC` |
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
| `quartz-dawn-waves-1` | `waves` | 3 | `#AE2971`, `#247399` |
| `quartz-dawn-orbs-2` | `orbs` | 3 | `#AE2971`, `#247399` |
| `quartz-dawn-stars-3` | `stars` | 20 | `#AE2971`, `#247399` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 18%, #FFFFFF 0%, #FBF5F7 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.62
  },
  "parallax": {
    "enabled": true,
    "pointer": 14,
    "scroll": 0.057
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
      "id": "quartz-dawn-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#AE2971",
        "#247399"
      ],
      "opacity": 0.128,
      "size": {
        "min": 356,
        "max": 642
      },
      "duration": {
        "min": 45,
        "max": 88
      },
      "travel": {
        "x": 20,
        "y": 9
      },
      "position": {
        "x": 14,
        "y": 13
      },
      "blur": 0,
      "glow": 1,
      "rotation": -9,
      "depth": 1.16,
      "seed": 206400
    },
    {
      "id": "quartz-dawn-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#AE2971",
        "#247399"
      ],
      "opacity": 0.115,
      "size": {
        "min": 243,
        "max": 439
      },
      "duration": {
        "min": 49,
        "max": 74
      },
      "travel": {
        "x": 10,
        "y": -7
      },
      "position": {
        "x": 33,
        "y": 10
      },
      "blur": 43,
      "glow": 0,
      "rotation": 0,
      "depth": 0.76,
      "seed": 206419
    },
    {
      "id": "quartz-dawn-stars-3",
      "kind": "stars",
      "count": 20,
      "colors": [
        "#AE2971",
        "#247399"
      ],
      "opacity": 0.23,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 55,
        "max": 93
      },
      "travel": {
        "x": 25,
        "y": -8
      },
      "position": {
        "x": 2,
        "y": 0
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.69,
      "seed": 206438
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "quartz-dawn-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=quartz-dawn-light`.
