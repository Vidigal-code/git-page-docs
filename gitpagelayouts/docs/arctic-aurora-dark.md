# Arctic Aurora Dark

Teal and violet curtains over arctic ice (dark)

| Field | Value |
| --- | --- |
| Id | `arctic-aurora-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/arctic-aurora-dark.json`](../templates/arctic-aurora-dark.json) |
| Light/dark pairing | Paired light/dark group: `arctic-aurora` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F1D1C` |
| `primary` | `#5EEAD4` |
| `secondary` | `#C4B5FD` |
| `text` | `#F1F9F8` |
| `textSecondary` | `#BED0CF` |
| `cardBackground` | `#1E2F2E` |
| `cardBorder` | `#465957` |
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
| `arctic-aurora-waves-1` | `waves` | 3 | `#5EEAD4`, `#C4B5FD` |
| `arctic-aurora-orbs-2` | `orbs` | 4 | `#5EEAD4`, `#C4B5FD` |
| `arctic-aurora-stars-3` | `stars` | 14 | `#5EEAD4`, `#C4B5FD` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 10%, #1E2F2E 0%, #0F1D1C 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.61
  },
  "parallax": {
    "enabled": true,
    "pointer": 11,
    "scroll": 0.039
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
      "id": "arctic-aurora-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#5EEAD4",
        "#C4B5FD"
      ],
      "opacity": 0.2,
      "size": {
        "min": 310,
        "max": 612
      },
      "duration": {
        "min": 52,
        "max": 89
      },
      "travel": {
        "x": 19,
        "y": 7
      },
      "position": {
        "x": 35,
        "y": 3
      },
      "blur": 0,
      "glow": 0,
      "rotation": 21,
      "depth": 0.93,
      "seed": 204500
    },
    {
      "id": "arctic-aurora-orbs-2",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#5EEAD4",
        "#C4B5FD"
      ],
      "opacity": 0.1,
      "size": {
        "min": 207,
        "max": 440
      },
      "duration": {
        "min": 46,
        "max": 73
      },
      "travel": {
        "x": 12,
        "y": -2
      },
      "position": {
        "x": 28,
        "y": 16
      },
      "blur": 50,
      "glow": 0,
      "rotation": 0,
      "depth": 1.34,
      "seed": 204519
    },
    {
      "id": "arctic-aurora-stars-3",
      "kind": "stars",
      "count": 14,
      "colors": [
        "#5EEAD4",
        "#C4B5FD"
      ],
      "opacity": 0.42,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 44,
        "max": 91
      },
      "travel": {
        "x": 27,
        "y": -5
      },
      "position": {
        "x": 26,
        "y": 3
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.91,
      "seed": 204538
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "arctic-aurora-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=arctic-aurora-dark`.
