# Citrus Grove Dark

Bright citrus sparks over leafy waves (dark)

| Field | Value |
| --- | --- |
| Id | `citrus-grove-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/citrus-grove-dark.json`](../templates/citrus-grove-dark.json) |
| Light/dark pairing | Paired light/dark group: `citrus-grove` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#181D0F` |
| `primary` | `#BEF264` |
| `secondary` | `#FDE047` |
| `text` | `#F6F9F1` |
| `textSecondary` | `#CAD0BE` |
| `cardBackground` | `#2A2F1E` |
| `cardBorder` | `#535946` |
| `error` | `#FDA4AF` |
| `success` | `#86EFAC` |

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
| `citrus-grove-stars-1` | `stars` | 18 | `#BEF264`, `#FDE047` |
| `citrus-grove-orbs-2` | `orbs` | 3 | `#BEF264`, `#FDE047` |
| `citrus-grove-waves-3` | `waves` | 4 | `#BEF264`, `#FDE047` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 18%, #2A2F1E 0%, #181D0F 82%)",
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
        "#BEF264",
        "#FDE047"
      ],
      "opacity": 0.38,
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
        "#BEF264",
        "#FDE047"
      ],
      "opacity": 0.13,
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
        "#BEF264",
        "#FDE047"
      ],
      "opacity": 0.22,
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
{ "site": { "defaultTheme": "citrus-grove-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=citrus-grove-dark`.
