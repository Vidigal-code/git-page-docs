# Orbit Mist Light

Faint orbital haze with distant points of light (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `orbit-mist-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/orbit-mist-light.json`](../templates/orbit-mist-light.json) |
| Light/dark pairing | Paired light/dark group: `orbit-mist` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F4F7FD` |
| `primary` | `#3B68B8` |
| `secondary` | `#7055B0` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D0DBEE` |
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
| `orbit-mist-orbs-1` | `orbs` | 4 | `#7055B0` |
| `orbit-mist-stars-2` | `stars` | 14 | `#3B68B8` |
| `orbit-mist-waves-3` | `waves` | 2 | `#3B68B8`, `#7055B0` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 32% 16%, #EEF0FA 0%, #F4F7FD 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.5
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.055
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
      "id": "orbit-mist-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#7055B0"
      ],
      "opacity": 0.136,
      "size": {
        "min": 220,
        "max": 460
      },
      "duration": {
        "min": 55,
        "max": 83
      },
      "travel": {
        "x": 14,
        "y": -8
      },
      "position": {
        "x": -8,
        "y": -4
      },
      "blur": 58,
      "glow": 0,
      "rotation": 0,
      "depth": 0.6,
      "seed": 203700
    },
    {
      "id": "orbit-mist-stars-2",
      "kind": "stars",
      "count": 14,
      "colors": [
        "#3B68B8"
      ],
      "opacity": 0.267,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 69,
        "max": 102
      },
      "travel": {
        "x": 4,
        "y": -10
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.35,
      "seed": 203719
    },
    {
      "id": "orbit-mist-waves-3",
      "kind": "waves",
      "count": 2,
      "colors": [
        "#3B68B8",
        "#7055B0"
      ],
      "opacity": 0.093,
      "size": {
        "min": 390,
        "max": 610
      },
      "duration": {
        "min": 80,
        "max": 110
      },
      "travel": {
        "x": -7,
        "y": 5
      },
      "position": {
        "x": 9,
        "y": 7
      },
      "blur": 0,
      "glow": 0,
      "rotation": 28,
      "depth": 0.4,
      "seed": 203738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "orbit-mist-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=orbit-mist-light`.
