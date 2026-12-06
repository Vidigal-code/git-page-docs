# Hologram Bloom Light

Luminous blooms over a fine spatial grid (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `hologram-bloom-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/hologram-bloom-light.json`](../templates/hologram-bloom-light.json) |
| Light/dark pairing | Paired light/dark group: `hologram-bloom` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F4FC` |
| `primary` | `#167D7A` |
| `secondary` | `#684CB5` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#C7E0DF` |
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
| `hologram-bloom-orbs-1` | `orbs` | 4 | `#167D7A`, `#684CB5` |
| `hologram-bloom-grid-2` | `grid` | 1 | `#167D7A` |
| `hologram-bloom-stars-3` | `stars` | 12 | `#684CB5` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 18%, #EFECF9 0%, #F5F4FC 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.6
  },
  "parallax": {
    "enabled": true,
    "pointer": 16,
    "scroll": 0.05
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
      "id": "hologram-bloom-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#167D7A",
        "#684CB5"
      ],
      "opacity": 0.143,
      "size": {
        "min": 180,
        "max": 360
      },
      "duration": {
        "min": 40,
        "max": 66
      },
      "travel": {
        "x": 12,
        "y": -9
      },
      "position": {
        "x": -8,
        "y": 1
      },
      "blur": 45,
      "glow": 0,
      "rotation": 0,
      "depth": 1.2,
      "seed": 202900
    },
    {
      "id": "hologram-bloom-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#167D7A"
      ],
      "opacity": 0.056,
      "size": {
        "min": 52,
        "max": 68
      },
      "duration": {
        "min": 75,
        "max": 105
      },
      "travel": {
        "x": 6,
        "y": 4
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 6,
      "depth": 0.45,
      "seed": 202919
    },
    {
      "id": "hologram-bloom-stars-3",
      "kind": "stars",
      "count": 12,
      "colors": [
        "#684CB5"
      ],
      "opacity": 0.26,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 65,
        "max": 95
      },
      "travel": {
        "x": 4,
        "y": -6
      },
      "position": {
        "x": 1,
        "y": -2
      },
      "blur": 0,
      "glow": 5,
      "rotation": 0,
      "depth": 0.8,
      "seed": 202938
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "hologram-bloom-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=hologram-bloom-light`.
