# Velour Night Dark

Velour purple night with rose glow (dark)

| Field | Value |
| --- | --- |
| Id | `velour-night-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/velour-night-dark.json`](../templates/velour-night-dark.json) |
| Light/dark pairing | Paired light/dark group: `velour-night` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#180F1D` |
| `primary` | `#D8B4FE` |
| `secondary` | `#FDA4AF` |
| `text` | `#F6F1F9` |
| `textSecondary` | `#C9BED0` |
| `cardBackground` | `#281E2F` |
| `cardBorder` | `#524659` |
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
| `velour-night-orbs-1` | `orbs` | 3 | `#D8B4FE`, `#FDA4AF` |
| `velour-night-waves-2` | `waves` | 5 | `#D8B4FE`, `#FDA4AF` |
| `velour-night-stars-3` | `stars` | 28 | `#D8B4FE`, `#FDA4AF` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 18%, #281E2F 0%, #180F1D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.63
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.051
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
      "id": "velour-night-orbs-1",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#D8B4FE",
        "#FDA4AF"
      ],
      "opacity": 0.19,
      "size": {
        "min": 221,
        "max": 465
      },
      "duration": {
        "min": 49,
        "max": 76
      },
      "travel": {
        "x": 12,
        "y": 2
      },
      "position": {
        "x": -12,
        "y": -1
      },
      "blur": 54,
      "glow": 0,
      "rotation": 0,
      "depth": 0.74,
      "seed": 206000
    },
    {
      "id": "velour-night-waves-2",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#D8B4FE",
        "#FDA4AF"
      ],
      "opacity": 0.19,
      "size": {
        "min": 367,
        "max": 617
      },
      "duration": {
        "min": 48,
        "max": 80
      },
      "travel": {
        "x": 12,
        "y": 11
      },
      "position": {
        "x": 7,
        "y": 21
      },
      "blur": 0,
      "glow": 0,
      "rotation": -2,
      "depth": 1.04,
      "seed": 206019
    },
    {
      "id": "velour-night-stars-3",
      "kind": "stars",
      "count": 28,
      "colors": [
        "#D8B4FE",
        "#FDA4AF"
      ],
      "opacity": 0.4,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 64,
        "max": 85
      },
      "travel": {
        "x": 27,
        "y": -8
      },
      "position": {
        "x": -10,
        "y": 18
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.69,
      "seed": 206038
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "velour-night-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=velour-night-dark`.
