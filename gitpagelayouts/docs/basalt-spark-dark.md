# Basalt Spark Dark

Basalt columns lit by yellow sparks (dark)

| Field | Value |
| --- | --- |
| Id | `basalt-spark-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/basalt-spark-dark.json`](../templates/basalt-spark-dark.json) |
| Light/dark pairing | Paired light/dark group: `basalt-spark` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F151D` |
| `primary` | `#CBD5E1` |
| `secondary` | `#FDE047` |
| `text` | `#F1F4F9` |
| `textSecondary` | `#BEC5D0` |
| `cardBackground` | `#1E252F` |
| `cardBorder` | `#464D59` |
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
| `basalt-spark-stars-1` | `stars` | 14 | `#CBD5E1`, `#FDE047` |
| `basalt-spark-streaks-2` | `streaks` | 9 | `#CBD5E1`, `#FDE047` |
| `basalt-spark-grid-3` | `grid` | 1 | `#CBD5E1`, `#FDE047` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 22% 22%, #1E252F 0%, #0F151D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.51
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.039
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
      "id": "basalt-spark-stars-1",
      "kind": "stars",
      "count": 14,
      "colors": [
        "#CBD5E1",
        "#FDE047"
      ],
      "opacity": 0.4,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 56,
        "max": 86
      },
      "travel": {
        "x": 10,
        "y": -12
      },
      "position": {
        "x": -8,
        "y": -6
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.7,
      "seed": 206100
    },
    {
      "id": "basalt-spark-streaks-2",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#CBD5E1",
        "#FDE047"
      ],
      "opacity": 0.25,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 54,
        "max": 84
      },
      "travel": {
        "x": -9,
        "y": 13
      },
      "position": {
        "x": 4,
        "y": 20
      },
      "blur": 0,
      "glow": 0,
      "rotation": -18,
      "depth": 0.73,
      "seed": 206119,
      "length": 135
    },
    {
      "id": "basalt-spark-grid-3",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#CBD5E1",
        "#FDE047"
      ],
      "opacity": 0.08,
      "size": {
        "min": 49,
        "max": 67
      },
      "duration": {
        "min": 77,
        "max": 108
      },
      "travel": {
        "x": 6,
        "y": 5
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -3,
      "depth": 0.59,
      "seed": 206138
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "basalt-spark-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=basalt-spark-dark`.
