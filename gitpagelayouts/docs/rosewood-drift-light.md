# Rosewood Drift Light

Rosewood ribbons with amber highlights (light)

| Field | Value |
| --- | --- |
| Id | `rosewood-drift-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/rosewood-drift-light.json`](../templates/rosewood-drift-light.json) |
| Light/dark pairing | Paired light/dark group: `rosewood-drift` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF5F6` |
| `primary` | `#AE2939` |
| `secondary` | `#81691E` |
| `text` | `#2E1A1D` |
| `textSecondary` | `#5E4A4D` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8D4D7` |
| `error` | `#B91C1C` |
| `success` | `#147C3B` |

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
| `rosewood-drift-waves-1` | `waves` | 3 | `#AE2939`, `#81691E` |
| `rosewood-drift-orbs-2` | `orbs` | 2 | `#AE2939`, `#81691E` |
| `rosewood-drift-stars-3` | `stars` | 21 | `#AE2939`, `#81691E` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 10%, #FFFFFF 0%, #FBF5F6 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.58
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.035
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
      "id": "rosewood-drift-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#AE2939",
        "#81691E"
      ],
      "opacity": 0.115,
      "size": {
        "min": 308,
        "max": 637
      },
      "duration": {
        "min": 57,
        "max": 82
      },
      "travel": {
        "x": 16,
        "y": 9
      },
      "position": {
        "x": 21,
        "y": 18
      },
      "blur": 0,
      "glow": 1,
      "rotation": 7,
      "depth": 0.58,
      "seed": 204000
    },
    {
      "id": "rosewood-drift-orbs-2",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#AE2939",
        "#81691E"
      ],
      "opacity": 0.102,
      "size": {
        "min": 240,
        "max": 479
      },
      "duration": {
        "min": 42,
        "max": 76
      },
      "travel": {
        "x": 14,
        "y": -5
      },
      "position": {
        "x": -1,
        "y": 19
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 0.62,
      "seed": 204019
    },
    {
      "id": "rosewood-drift-stars-3",
      "kind": "stars",
      "count": 21,
      "colors": [
        "#AE2939",
        "#81691E"
      ],
      "opacity": 0.301,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 56,
        "max": 96
      },
      "travel": {
        "x": 23,
        "y": -6
      },
      "position": {
        "x": -1,
        "y": -3
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.41,
      "seed": 204038
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "rosewood-drift-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=rosewood-drift-light`.
