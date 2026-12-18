# Crimson Tide Dark

Crimson swells with fine red spray (dark)

| Field | Value |
| --- | --- |
| Id | `crimson-tide-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/crimson-tide-dark.json`](../templates/crimson-tide-dark.json) |
| Light/dark pairing | Paired light/dark group: `crimson-tide` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#1D0F10` |
| `primary` | `#FCA5A5` |
| `secondary` | `#FDA4AF` |
| `text` | `#F9F1F1` |
| `textSecondary` | `#D0BEBF` |
| `cardBackground` | `#2F1E1F` |
| `cardBorder` | `#594647` |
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
| `crimson-tide-waves-1` | `waves` | 3 | `#FCA5A5`, `#FDA4AF` |
| `crimson-tide-streaks-2` | `streaks` | 9 | `#FCA5A5`, `#FDA4AF` |
| `crimson-tide-stars-3` | `stars` | 19 | `#FCA5A5`, `#FDA4AF` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 14%, #2F1E1F 0%, #1D0F10 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.49
  },
  "parallax": {
    "enabled": true,
    "pointer": 18,
    "scroll": 0.04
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
      "id": "crimson-tide-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#FCA5A5",
        "#FDA4AF"
      ],
      "opacity": 0.22,
      "size": {
        "min": 358,
        "max": 617
      },
      "duration": {
        "min": 47,
        "max": 84
      },
      "travel": {
        "x": 12,
        "y": 7
      },
      "position": {
        "x": 11,
        "y": 6
      },
      "blur": 0,
      "glow": 1,
      "rotation": -8,
      "depth": 1.1,
      "seed": 205200
    },
    {
      "id": "crimson-tide-streaks-2",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#FCA5A5",
        "#FDA4AF"
      ],
      "opacity": 0.32,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 55,
        "max": 83
      },
      "travel": {
        "x": -7,
        "y": 18
      },
      "position": {
        "x": 16,
        "y": -3
      },
      "blur": 0,
      "glow": 0,
      "rotation": -18,
      "depth": 0.73,
      "seed": 205219,
      "length": 138
    },
    {
      "id": "crimson-tide-stars-3",
      "kind": "stars",
      "count": 19,
      "colors": [
        "#FCA5A5",
        "#FDA4AF"
      ],
      "opacity": 0.44,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 50,
        "max": 79
      },
      "travel": {
        "x": 9,
        "y": -9
      },
      "position": {
        "x": 27,
        "y": 13
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.97,
      "seed": 205238
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "crimson-tide-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=crimson-tide-dark`.
