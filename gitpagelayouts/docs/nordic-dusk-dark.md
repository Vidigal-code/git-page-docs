# Nordic Dusk Dark

Cold blue twilight with soft northern haze (dark)

| Field | Value |
| --- | --- |
| Id | `nordic-dusk-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/nordic-dusk-dark.json`](../templates/nordic-dusk-dark.json) |
| Light/dark pairing | Paired light/dark group: `nordic-dusk` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F121D` |
| `primary` | `#A5B4FC` |
| `secondary` | `#7DD3FC` |
| `text` | `#F1F2F9` |
| `textSecondary` | `#BEC2D0` |
| `cardBackground` | `#1E212F` |
| `cardBorder` | `#464959` |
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
| `nordic-dusk-orbs-1` | `orbs` | 4 | `#A5B4FC`, `#7DD3FC` |
| `nordic-dusk-waves-2` | `waves` | 3 | `#A5B4FC`, `#7DD3FC` |
| `nordic-dusk-stars-3` | `stars` | 15 | `#A5B4FC`, `#7DD3FC` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 22% 10%, #1E212F 0%, #0F121D 82%)",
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
        "#A5B4FC",
        "#7DD3FC"
      ],
      "opacity": 0.2,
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
        "#A5B4FC",
        "#7DD3FC"
      ],
      "opacity": 0.16,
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
        "#A5B4FC",
        "#7DD3FC"
      ],
      "opacity": 0.37,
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
{ "site": { "defaultTheme": "nordic-dusk-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=nordic-dusk-dark`.
