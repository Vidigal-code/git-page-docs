# Copper Rain Light

Fine metallic rain and warm drifting sparks (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `copper-rain-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/copper-rain-light.json`](../templates/copper-rain-light.json) |
| Light/dark pairing | Paired light/dark group: `copper-rain` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FCF7F1` |
| `primary` | `#9A5524` |
| `secondary` | `#8F6913` |
| `text` | `#30251F` |
| `textSecondary` | `#5B5049` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E4D1C4` |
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
| `copper-rain-streaks-1` | `streaks` | 14 | `#9A5524`, `#8F6913` |
| `copper-rain-stars-2` | `stars` | 24 | `#9A5524`, `#8F6913` |
| `copper-rain-orbs-3` | `orbs` | 2 | `#9A5524`, `#8F6913` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 15%, #FFFFFF 0%, #FCF7F1 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.62
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.045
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
      "id": "copper-rain-streaks-1",
      "kind": "streaks",
      "count": 14,
      "colors": [
        "#9A5524",
        "#8F6913"
      ],
      "opacity": 0.272,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 35,
        "max": 62
      },
      "travel": {
        "x": 15,
        "y": 95
      },
      "position": {
        "x": 21,
        "y": -1
      },
      "blur": 0,
      "glow": 5,
      "rotation": 0,
      "depth": 0.55,
      "seed": 11121,
      "length": 33
    },
    {
      "id": "copper-rain-stars-2",
      "kind": "stars",
      "count": 24,
      "colors": [
        "#9A5524",
        "#8F6913"
      ],
      "opacity": 0.326,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 43,
        "max": 78
      },
      "travel": {
        "x": 20,
        "y": -14
      },
      "position": {
        "x": 44,
        "y": 12
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.97,
      "seed": 11140
    },
    {
      "id": "copper-rain-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#9A5524",
        "#8F6913"
      ],
      "opacity": 0.063,
      "size": {
        "min": 180,
        "max": 424
      },
      "duration": {
        "min": 39,
        "max": 68
      },
      "travel": {
        "x": 25,
        "y": 12
      },
      "position": {
        "x": 2,
        "y": 25
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 11159
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "copper-rain-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=copper-rain-light`.
