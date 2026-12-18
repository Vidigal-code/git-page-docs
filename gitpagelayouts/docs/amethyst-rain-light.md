# Amethyst Rain Light

Violet rain through a crystal glow (light)

| Field | Value |
| --- | --- |
| Id | `amethyst-rain-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/amethyst-rain-light.json`](../templates/amethyst-rain-light.json) |
| Light/dark pairing | Paired light/dark group: `amethyst-rain` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F8F5FB` |
| `primary` | `#4429AE` |
| `secondary` | `#9A29AE` |
| `text` | `#231A2E` |
| `textSecondary` | `#534A5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#DDD4E8` |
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
| `amethyst-rain-streaks-1` | `streaks` | 8 | `#4429AE`, `#9A29AE` |
| `amethyst-rain-orbs-2` | `orbs` | 3 | `#4429AE`, `#9A29AE` |
| `amethyst-rain-stars-3` | `stars` | 28 | `#4429AE`, `#9A29AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 14%, #FFFFFF 0%, #F8F5FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.57
  },
  "parallax": {
    "enabled": true,
    "pointer": 11,
    "scroll": 0.037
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
      "id": "amethyst-rain-streaks-1",
      "kind": "streaks",
      "count": 8,
      "colors": [
        "#4429AE",
        "#9A29AE"
      ],
      "opacity": 0.186,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 56,
        "max": 88
      },
      "travel": {
        "x": -10,
        "y": 15
      },
      "position": {
        "x": 9,
        "y": 20
      },
      "blur": 0,
      "glow": 0,
      "rotation": -17,
      "depth": 0.63,
      "seed": 203700,
      "length": 101
    },
    {
      "id": "amethyst-rain-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#4429AE",
        "#9A29AE"
      ],
      "opacity": 0.09,
      "size": {
        "min": 185,
        "max": 470
      },
      "duration": {
        "min": 44,
        "max": 75
      },
      "travel": {
        "x": 10,
        "y": 2
      },
      "position": {
        "x": 7,
        "y": 13
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 1.34,
      "seed": 203719
    },
    {
      "id": "amethyst-rain-stars-3",
      "kind": "stars",
      "count": 28,
      "colors": [
        "#4429AE",
        "#9A29AE"
      ],
      "opacity": 0.269,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 60,
        "max": 90
      },
      "travel": {
        "x": 8,
        "y": -6
      },
      "position": {
        "x": -9,
        "y": 18
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.78,
      "seed": 203738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "amethyst-rain-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=amethyst-rain-light`.
