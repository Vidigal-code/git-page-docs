# Graphite Bloom Dark

Graphite mesh with quiet rose blooms (dark)

| Field | Value |
| --- | --- |
| Id | `graphite-bloom-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/graphite-bloom-dark.json`](../templates/graphite-bloom-dark.json) |
| Light/dark pairing | Paired light/dark group: `graphite-bloom` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F131D` |
| `primary` | `#CBD5E1` |
| `secondary` | `#F9A8D4` |
| `text` | `#F1F3F9` |
| `textSecondary` | `#BEC4D0` |
| `cardBackground` | `#1E232F` |
| `cardBorder` | `#464C59` |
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
| `graphite-bloom-grid-1` | `grid` | 1 | `#CBD5E1`, `#F9A8D4` |
| `graphite-bloom-orbs-2` | `orbs` | 3 | `#CBD5E1`, `#F9A8D4` |
| `graphite-bloom-stars-3` | `stars` | 13 | `#CBD5E1`, `#F9A8D4` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 18%, #1E232F 0%, #0F131D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.66
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.059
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
      "id": "graphite-bloom-grid-1",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#CBD5E1",
        "#F9A8D4"
      ],
      "opacity": 0.09,
      "size": {
        "min": 54,
        "max": 64
      },
      "duration": {
        "min": 73,
        "max": 103
      },
      "travel": {
        "x": 4,
        "y": 5
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -2,
      "depth": 0.45,
      "seed": 203500
    },
    {
      "id": "graphite-bloom-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#CBD5E1",
        "#F9A8D4"
      ],
      "opacity": 0.2,
      "size": {
        "min": 234,
        "max": 442
      },
      "duration": {
        "min": 46,
        "max": 69
      },
      "travel": {
        "x": 10,
        "y": 0
      },
      "position": {
        "x": 2,
        "y": 13
      },
      "blur": 53,
      "glow": 0,
      "rotation": 0,
      "depth": 1,
      "seed": 203519
    },
    {
      "id": "graphite-bloom-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#CBD5E1",
        "#F9A8D4"
      ],
      "opacity": 0.43,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 57,
        "max": 86
      },
      "travel": {
        "x": 14,
        "y": -5
      },
      "position": {
        "x": -9,
        "y": 18
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.56,
      "seed": 203538
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "graphite-bloom-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=graphite-bloom-dark`.
