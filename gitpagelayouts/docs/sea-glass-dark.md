# Sea Glass Dark

Polished sea glass in green shallows (dark)

| Field | Value |
| --- | --- |
| Id | `sea-glass-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/sea-glass-dark.json`](../templates/sea-glass-dark.json) |
| Light/dark pairing | Paired light/dark group: `sea-glass` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F1D1A` |
| `primary` | `#5EEAD4` |
| `secondary` | `#86EFAC` |
| `text` | `#F1F9F7` |
| `textSecondary` | `#BED0CC` |
| `cardBackground` | `#1E2F2B` |
| `cardBorder` | `#465955` |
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
| `sea-glass-orbs-1` | `orbs` | 2 | `#5EEAD4`, `#86EFAC` |
| `sea-glass-waves-2` | `waves` | 3 | `#5EEAD4`, `#86EFAC` |
| `sea-glass-stars-3` | `stars` | 26 | `#5EEAD4`, `#86EFAC` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 22%, #1E2F2B 0%, #0F1D1A 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.65
  },
  "parallax": {
    "enabled": true,
    "pointer": 21,
    "scroll": 0.042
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
      "id": "sea-glass-orbs-1",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#5EEAD4",
        "#86EFAC"
      ],
      "opacity": 0.18,
      "size": {
        "min": 257,
        "max": 450
      },
      "duration": {
        "min": 46,
        "max": 74
      },
      "travel": {
        "x": 14,
        "y": -3
      },
      "position": {
        "x": 6,
        "y": 7
      },
      "blur": 46,
      "glow": 0,
      "rotation": 0,
      "depth": 0.97,
      "seed": 205100
    },
    {
      "id": "sea-glass-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#5EEAD4",
        "#86EFAC"
      ],
      "opacity": 0.2,
      "size": {
        "min": 363,
        "max": 637
      },
      "duration": {
        "min": 58,
        "max": 90
      },
      "travel": {
        "x": 24,
        "y": 6
      },
      "position": {
        "x": 8,
        "y": 19
      },
      "blur": 0,
      "glow": 1,
      "rotation": -5,
      "depth": 0.8,
      "seed": 205119
    },
    {
      "id": "sea-glass-stars-3",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#5EEAD4",
        "#86EFAC"
      ],
      "opacity": 0.47,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 50,
        "max": 95
      },
      "travel": {
        "x": 4,
        "y": -9
      },
      "position": {
        "x": 31,
        "y": 16
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.87,
      "seed": 205138
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "sea-glass-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=sea-glass-dark`.
