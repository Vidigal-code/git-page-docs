# Arctic Aurora Light

Teal and violet curtains over arctic ice (light)

| Field | Value |
| --- | --- |
| Id | `arctic-aurora-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/arctic-aurora-light.json`](../templates/arctic-aurora-light.json) |
| Light/dark pairing | Paired light/dark group: `arctic-aurora` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5FBFB` |
| `primary` | `#1D7C6D` |
| `secondary` | `#4429AE` |
| `text` | `#1A2E2C` |
| `textSecondary` | `#4A5E5D` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E8E6` |
| `error` | `#B91C1C` |
| `success` | `#157E3C` |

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
| `arctic-aurora-waves-1` | `waves` | 3 | `#1D7C6D`, `#4429AE` |
| `arctic-aurora-orbs-2` | `orbs` | 4 | `#1D7C6D`, `#4429AE` |
| `arctic-aurora-stars-3` | `stars` | 14 | `#1D7C6D`, `#4429AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 10%, #FFFFFF 0%, #F5FBFB 82%)",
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
        "#1D7C6D",
        "#4429AE"
      ],
      "opacity": 0.128,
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
        "#1D7C6D",
        "#4429AE"
      ],
      "opacity": 0.064,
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
        "#1D7C6D",
        "#4429AE"
      ],
      "opacity": 0.269,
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
{ "site": { "defaultTheme": "arctic-aurora-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=arctic-aurora-light`.
