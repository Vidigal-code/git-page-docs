# Citrus Grove Light

Bright citrus sparks over leafy waves (light)

| Field | Value |
| --- | --- |
| Id | `citrus-grove-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/citrus-grove-light.json`](../templates/citrus-grove-light.json) |
| Light/dark pairing | Paired light/dark group: `citrus-grove` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F9FBF5` |
| `primary` | `#56781C` |
| `secondary` | `#7F6F1E` |
| `text` | `#282E1A` |
| `textSecondary` | `#585E4A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E2E8D4` |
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
| `citrus-grove-stars-1` | `stars` | 18 | `#56781C`, `#7F6F1E` |
| `citrus-grove-orbs-2` | `orbs` | 3 | `#56781C`, `#7F6F1E` |
| `citrus-grove-waves-3` | `waves` | 4 | `#56781C`, `#7F6F1E` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 18%, #FFFFFF 0%, #F9FBF5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.54
  },
  "parallax": {
    "enabled": true,
    "pointer": 13,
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
      "id": "citrus-grove-stars-1",
      "kind": "stars",
      "count": 18,
      "colors": [
        "#56781C",
        "#7F6F1E"
      ],
      "opacity": 0.243,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 44,
        "max": 83
      },
      "travel": {
        "x": 14,
        "y": -13
      },
      "position": {
        "x": 23,
        "y": -2
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.86,
      "seed": 203900
    },
    {
      "id": "citrus-grove-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#56781C",
        "#7F6F1E"
      ],
      "opacity": 0.083,
      "size": {
        "min": 227,
        "max": 451
      },
      "duration": {
        "min": 43,
        "max": 70
      },
      "travel": {
        "x": 11,
        "y": 9
      },
      "position": {
        "x": 27,
        "y": -4
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 0.99,
      "seed": 203919
    },
    {
      "id": "citrus-grove-waves-3",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#56781C",
        "#7F6F1E"
      ],
      "opacity": 0.141,
      "size": {
        "min": 369,
        "max": 637
      },
      "duration": {
        "min": 54,
        "max": 83
      },
      "travel": {
        "x": 24,
        "y": 12
      },
      "position": {
        "x": 18,
        "y": 14
      },
      "blur": 0,
      "glow": 2,
      "rotation": 15,
      "depth": 0.77,
      "seed": 203938
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "citrus-grove-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=citrus-grove-light`.
