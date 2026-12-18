# Lapis Thread Light

Lapis threads woven through fine light (light)

| Field | Value |
| --- | --- |
| Id | `lapis-thread-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/lapis-thread-light.json`](../templates/lapis-thread-light.json) |
| Light/dark pairing | Paired light/dark group: `lapis-thread` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F6FB` |
| `primary` | `#2940AE` |
| `secondary` | `#2967AE` |
| `text` | `#1A1C2E` |
| `textSecondary` | `#4A4D5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4D7E8` |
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
| `lapis-thread-grid-1` | `grid` | 1 | `#2940AE`, `#2967AE` |
| `lapis-thread-streaks-2` | `streaks` | 7 | `#2940AE`, `#2967AE` |
| `lapis-thread-stars-3` | `stars` | 26 | `#2940AE`, `#2967AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 18%, #FFFFFF 0%, #F5F6FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.57
  },
  "parallax": {
    "enabled": true,
    "pointer": 14,
    "scroll": 0.041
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
      "id": "lapis-thread-grid-1",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#2940AE",
        "#2967AE"
      ],
      "opacity": 0.051,
      "size": {
        "min": 53,
        "max": 65
      },
      "duration": {
        "min": 76,
        "max": 105
      },
      "travel": {
        "x": 4,
        "y": 6
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 6,
      "depth": 0.51,
      "seed": 206900
    },
    {
      "id": "lapis-thread-streaks-2",
      "kind": "streaks",
      "count": 7,
      "colors": [
        "#2940AE",
        "#2967AE"
      ],
      "opacity": 0.154,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 52,
        "max": 87
      },
      "travel": {
        "x": -10,
        "y": 18
      },
      "position": {
        "x": 30,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -19,
      "depth": 0.74,
      "seed": 206919,
      "length": 132
    },
    {
      "id": "lapis-thread-stars-3",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#2940AE",
        "#2967AE"
      ],
      "opacity": 0.269,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 53,
        "max": 85
      },
      "travel": {
        "x": 5,
        "y": -13
      },
      "position": {
        "x": 7,
        "y": 1
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.95,
      "seed": 206938
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "lapis-thread-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=lapis-thread-light`.
