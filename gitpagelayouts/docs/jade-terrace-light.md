# Jade Terrace Light

Layered jade terraces over a fine lattice (light)

| Field | Value |
| --- | --- |
| Id | `jade-terrace-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/jade-terrace-light.json`](../templates/jade-terrace-light.json) |
| Light/dark pairing | Paired light/dark group: `jade-terrace` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5FBF9` |
| `primary` | `#1D7C57` |
| `secondary` | `#1D7C6D` |
| `text` | `#1A2E27` |
| `textSecondary` | `#4A5E58` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E8E1` |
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
| `jade-terrace-waves-1` | `waves` | 3 | `#1D7C57`, `#1D7C6D` |
| `jade-terrace-grid-2` | `grid` | 1 | `#1D7C57`, `#1D7C6D` |
| `jade-terrace-orbs-3` | `orbs` | 3 | `#1D7C57`, `#1D7C6D` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 14%, #FFFFFF 0%, #F5FBF9 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.57
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.047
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
      "id": "jade-terrace-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#1D7C57",
        "#1D7C6D"
      ],
      "opacity": 0.115,
      "size": {
        "min": 334,
        "max": 607
      },
      "duration": {
        "min": 57,
        "max": 76
      },
      "travel": {
        "x": 21,
        "y": 9
      },
      "position": {
        "x": 31,
        "y": 21
      },
      "blur": 0,
      "glow": 1,
      "rotation": 1,
      "depth": 0.62,
      "seed": 203300
    },
    {
      "id": "jade-terrace-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#1D7C57",
        "#1D7C6D"
      ],
      "opacity": 0.058,
      "size": {
        "min": 54,
        "max": 69
      },
      "duration": {
        "min": 76,
        "max": 101
      },
      "travel": {
        "x": 7,
        "y": 6
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 6,
      "depth": 0.49,
      "seed": 203319
    },
    {
      "id": "jade-terrace-orbs-3",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#1D7C57",
        "#1D7C6D"
      ],
      "opacity": 0.122,
      "size": {
        "min": 204,
        "max": 468
      },
      "duration": {
        "min": 44,
        "max": 68
      },
      "travel": {
        "x": 13,
        "y": 12
      },
      "position": {
        "x": -12,
        "y": -5
      },
      "blur": 44,
      "glow": 0,
      "rotation": 0,
      "depth": 1.11,
      "seed": 203338
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "jade-terrace-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=jade-terrace-light`.
