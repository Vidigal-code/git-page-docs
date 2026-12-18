# Magenta Pulse Dark

Magenta pulses across a warm grid (dark)

| Field | Value |
| --- | --- |
| Id | `magenta-pulse-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/magenta-pulse-dark.json`](../templates/magenta-pulse-dark.json) |
| Light/dark pairing | Paired light/dark group: `magenta-pulse` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#1D0F1B` |
| `primary` | `#F0ABFC` |
| `secondary` | `#FDBA74` |
| `text` | `#F9F1F8` |
| `textSecondary` | `#D0BECE` |
| `cardBackground` | `#2F1E2D` |
| `cardBorder` | `#594657` |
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
| `magenta-pulse-streaks-1` | `streaks` | 7 | `#F0ABFC`, `#FDBA74` |
| `magenta-pulse-grid-2` | `grid` | 1 | `#F0ABFC`, `#FDBA74` |
| `magenta-pulse-orbs-3` | `orbs` | 2 | `#F0ABFC`, `#FDBA74` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 14%, #2F1E2D 0%, #1D0F1B 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.64
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.05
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
      "id": "magenta-pulse-streaks-1",
      "kind": "streaks",
      "count": 7,
      "colors": [
        "#F0ABFC",
        "#FDBA74"
      ],
      "opacity": 0.26,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 57,
        "max": 81
      },
      "travel": {
        "x": -8,
        "y": 17
      },
      "position": {
        "x": 2,
        "y": 9
      },
      "blur": 0,
      "glow": 0,
      "rotation": -14,
      "depth": 0.53,
      "seed": 205600,
      "length": 105
    },
    {
      "id": "magenta-pulse-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#F0ABFC",
        "#FDBA74"
      ],
      "opacity": 0.09,
      "size": {
        "min": 52,
        "max": 66
      },
      "duration": {
        "min": 78,
        "max": 106
      },
      "travel": {
        "x": 7,
        "y": 4
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 4,
      "depth": 0.47,
      "seed": 205619
    },
    {
      "id": "magenta-pulse-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#F0ABFC",
        "#FDBA74"
      ],
      "opacity": 0.15,
      "size": {
        "min": 206,
        "max": 464
      },
      "duration": {
        "min": 44,
        "max": 74
      },
      "travel": {
        "x": 15,
        "y": 2
      },
      "position": {
        "x": 8,
        "y": 12
      },
      "blur": 53,
      "glow": 0,
      "rotation": 0,
      "depth": 1.02,
      "seed": 205638
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "magenta-pulse-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=magenta-pulse-dark`.
