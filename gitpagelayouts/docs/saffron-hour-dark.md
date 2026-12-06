# Saffron Hour Dark

Warm horizon glow over slow ribbons (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `saffron-hour-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/saffron-hour-dark.json`](../templates/saffron-hour-dark.json) |
| Light/dark pairing | Paired light/dark group: `saffron-hour` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#241A12` |
| `primary` | `#FCD34D` |
| `secondary` | `#FB923C` |
| `text` | `#FFF8F1` |
| `textSecondary` | `#DECEC6` |
| `cardBackground` | `#362C25` |
| `cardBorder` | `#59514B` |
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
| `saffron-hour-orbs-1` | `orbs` | 6 | `#FCD34D`, `#FB923C` |
| `saffron-hour-waves-2` | `waves` | 7 | `#FCD34D`, `#FB923C` |
| `saffron-hour-stars-3` | `stars` | 13 | `#FCD34D`, `#FB923C` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 25% 15%, #362C25 0%, #241A12 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.55
  },
  "parallax": {
    "enabled": true,
    "pointer": 14,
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
      "id": "saffron-hour-orbs-1",
      "kind": "orbs",
      "count": 6,
      "colors": [
        "#FCD34D",
        "#FB923C"
      ],
      "opacity": 0.16,
      "size": {
        "min": 180,
        "max": 400
      },
      "duration": {
        "min": 38,
        "max": 74
      },
      "travel": {
        "x": 12,
        "y": 12
      },
      "position": {
        "x": 10,
        "y": -8
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.55,
      "seed": 11020
    },
    {
      "id": "saffron-hour-waves-2",
      "kind": "waves",
      "count": 7,
      "colors": [
        "#FCD34D",
        "#FB923C"
      ],
      "opacity": 0.21,
      "size": {
        "min": 300,
        "max": 650
      },
      "duration": {
        "min": 40,
        "max": 80
      },
      "travel": {
        "x": 17,
        "y": 12
      },
      "position": {
        "x": 33,
        "y": 5
      },
      "blur": 0,
      "glow": 2,
      "rotation": 4,
      "depth": 0.97,
      "seed": 11039
    },
    {
      "id": "saffron-hour-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#FCD34D",
        "#FB923C"
      ],
      "opacity": 0.278,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 42,
        "max": 84
      },
      "travel": {
        "x": 22,
        "y": -14
      },
      "position": {
        "x": -9,
        "y": 18
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 11058
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "saffron-hour-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=saffron-hour-dark`.
