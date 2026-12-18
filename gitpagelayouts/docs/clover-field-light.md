# Clover Field Light

Clover field with drifting pollen (light)

| Field | Value |
| --- | --- |
| Id | `clover-field-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/clover-field-light.json`](../templates/clover-field-light.json) |
| Light/dark pairing | Paired light/dark group: `clover-field` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5FBF7` |
| `primary` | `#1E7F41` |
| `secondary` | `#7C6D1D` |
| `text` | `#1A2E20` |
| `textSecondary` | `#4A5E51` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E8DB` |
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
| `clover-field-stars-1` | `stars` | 18 | `#1E7F41`, `#7C6D1D` |
| `clover-field-orbs-2` | `orbs` | 3 | `#1E7F41`, `#7C6D1D` |
| `clover-field-waves-3` | `waves` | 4 | `#1E7F41`, `#7C6D1D` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 22% 14%, #FFFFFF 0%, #F5FBF7 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.51
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.058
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
      "id": "clover-field-stars-1",
      "kind": "stars",
      "count": 18,
      "colors": [
        "#1E7F41",
        "#7C6D1D"
      ],
      "opacity": 0.243,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 44,
        "max": 83
      },
      "travel": {
        "x": 23,
        "y": -9
      },
      "position": {
        "x": 24,
        "y": 16
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.55,
      "seed": 206200
    },
    {
      "id": "clover-field-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#1E7F41",
        "#7C6D1D"
      ],
      "opacity": 0.109,
      "size": {
        "min": 204,
        "max": 426
      },
      "duration": {
        "min": 48,
        "max": 71
      },
      "travel": {
        "x": 12,
        "y": 2
      },
      "position": {
        "x": 6,
        "y": -2
      },
      "blur": 44,
      "glow": 0,
      "rotation": 0,
      "depth": 0.65,
      "seed": 206219
    },
    {
      "id": "clover-field-waves-3",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#1E7F41",
        "#7C6D1D"
      ],
      "opacity": 0.134,
      "size": {
        "min": 322,
        "max": 631
      },
      "duration": {
        "min": 49,
        "max": 80
      },
      "travel": {
        "x": 15,
        "y": 6
      },
      "position": {
        "x": -5,
        "y": 17
      },
      "blur": 0,
      "glow": 2,
      "rotation": -3,
      "depth": 0.51,
      "seed": 206238
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "clover-field-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=clover-field-light`.
