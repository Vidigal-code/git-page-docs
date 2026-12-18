# Mulberry Silk Light

Mulberry silk in long slow folds (light)

| Field | Value |
| --- | --- |
| Id | `mulberry-silk-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/mulberry-silk-light.json`](../templates/mulberry-silk-light.json) |
| Light/dark pairing | Paired light/dark group: `mulberry-silk` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF5FA` |
| `primary` | `#9A29AE` |
| `secondary` | `#4429AE` |
| `text` | `#2E1A2A` |
| `textSecondary` | `#5E4A5A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8D4E4` |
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
| `mulberry-silk-waves-1` | `waves` | 4 | `#9A29AE`, `#4429AE` |
| `mulberry-silk-streaks-2` | `streaks` | 9 | `#9A29AE`, `#4429AE` |
| `mulberry-silk-orbs-3` | `orbs` | 3 | `#9A29AE`, `#4429AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 10%, #FFFFFF 0%, #FBF5FA 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.72
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
    "scroll": 0.057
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
      "id": "mulberry-silk-waves-1",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#9A29AE",
        "#4429AE"
      ],
      "opacity": 0.134,
      "size": {
        "min": 319,
        "max": 649
      },
      "duration": {
        "min": 58,
        "max": 84
      },
      "travel": {
        "x": 18,
        "y": 11
      },
      "position": {
        "x": 10,
        "y": 12
      },
      "blur": 0,
      "glow": 2,
      "rotation": -3,
      "depth": 0.84,
      "seed": 206600
    },
    {
      "id": "mulberry-silk-streaks-2",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#9A29AE",
        "#4429AE"
      ],
      "opacity": 0.179,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 53,
        "max": 87
      },
      "travel": {
        "x": -9,
        "y": 17
      },
      "position": {
        "x": -6,
        "y": 4
      },
      "blur": 0,
      "glow": 0,
      "rotation": -17,
      "depth": 0.73,
      "seed": 206619,
      "length": 122
    },
    {
      "id": "mulberry-silk-orbs-3",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#9A29AE",
        "#4429AE"
      ],
      "opacity": 0.096,
      "size": {
        "min": 244,
        "max": 408
      },
      "duration": {
        "min": 48,
        "max": 74
      },
      "travel": {
        "x": 14,
        "y": -1
      },
      "position": {
        "x": 13,
        "y": 11
      },
      "blur": 52,
      "glow": 0,
      "rotation": 0,
      "depth": 0.62,
      "seed": 206638
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "mulberry-silk-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=mulberry-silk-light`.
