# Storm Lantern Dark

Storm rain around a steady amber light (dark)

| Field | Value |
| --- | --- |
| Id | `storm-lantern-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/storm-lantern-dark.json`](../templates/storm-lantern-dark.json) |
| Light/dark pairing | Paired light/dark group: `storm-lantern` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F121D` |
| `primary` | `#A5B4FC` |
| `secondary` | `#FDBA74` |
| `text` | `#F1F3F9` |
| `textSecondary` | `#BEC2D0` |
| `cardBackground` | `#1E222F` |
| `cardBorder` | `#464A59` |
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
| `storm-lantern-streaks-1` | `streaks` | 9 | `#A5B4FC`, `#FDBA74` |
| `storm-lantern-orbs-2` | `orbs` | 4 | `#A5B4FC`, `#FDBA74` |
| `storm-lantern-stars-3` | `stars` | 14 | `#A5B4FC`, `#FDBA74` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 18%, #1E222F 0%, #0F121D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.66
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.044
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
      "id": "storm-lantern-streaks-1",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#A5B4FC",
        "#FDBA74"
      ],
      "opacity": 0.3,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 51,
        "max": 84
      },
      "travel": {
        "x": -6,
        "y": 12
      },
      "position": {
        "x": 18,
        "y": -1
      },
      "blur": 0,
      "glow": 0,
      "rotation": -18,
      "depth": 0.48,
      "seed": 206500,
      "length": 126
    },
    {
      "id": "storm-lantern-orbs-2",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#A5B4FC",
        "#FDBA74"
      ],
      "opacity": 0.19,
      "size": {
        "min": 190,
        "max": 431
      },
      "duration": {
        "min": 46,
        "max": 68
      },
      "travel": {
        "x": 15,
        "y": -1
      },
      "position": {
        "x": -6,
        "y": 13
      },
      "blur": 49,
      "glow": 0,
      "rotation": 0,
      "depth": 0.73,
      "seed": 206519
    },
    {
      "id": "storm-lantern-stars-3",
      "kind": "stars",
      "count": 14,
      "colors": [
        "#A5B4FC",
        "#FDBA74"
      ],
      "opacity": 0.46,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 44,
        "max": 93
      },
      "travel": {
        "x": 12,
        "y": -12
      },
      "position": {
        "x": -4,
        "y": 18
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.47,
      "seed": 206538
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "storm-lantern-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=storm-lantern-dark`.
