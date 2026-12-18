# Harbor Fog Light

Harbor mist with slow teal currents (light)

| Field | Value |
| --- | --- |
| Id | `harbor-fog-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/harbor-fog-light.json`](../templates/harbor-fog-light.json) |
| Light/dark pairing | Paired light/dark group: `harbor-fog` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F8FB` |
| `primary` | `#2967AE` |
| `secondary` | `#1D7A6C` |
| `text` | `#1A252E` |
| `textSecondary` | `#4A565E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E0E8` |
| `error` | `#B91C1C` |
| `success` | `#157E3C` |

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
| `harbor-fog-orbs-1` | `orbs` | 2 | `#2967AE`, `#1D7A6C` |
| `harbor-fog-waves-2` | `waves` | 4 | `#2967AE`, `#1D7A6C` |
| `harbor-fog-streaks-3` | `streaks` | 9 | `#2967AE`, `#1D7A6C` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 18%, #FFFFFF 0%, #F5F8FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.71
  },
  "parallax": {
    "enabled": true,
    "pointer": 13,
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
      "id": "harbor-fog-orbs-1",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#2967AE",
        "#1D7A6C"
      ],
      "opacity": 0.09,
      "size": {
        "min": 201,
        "max": 445
      },
      "duration": {
        "min": 43,
        "max": 68
      },
      "travel": {
        "x": 13,
        "y": 2
      },
      "position": {
        "x": -3,
        "y": 1
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 203800
    },
    {
      "id": "harbor-fog-waves-2",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#2967AE",
        "#1D7A6C"
      ],
      "opacity": 0.122,
      "size": {
        "min": 326,
        "max": 647
      },
      "duration": {
        "min": 51,
        "max": 82
      },
      "travel": {
        "x": 15,
        "y": 7
      },
      "position": {
        "x": 22,
        "y": -6
      },
      "blur": 0,
      "glow": 2,
      "rotation": -13,
      "depth": 0.69,
      "seed": 203819
    },
    {
      "id": "harbor-fog-streaks-3",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#2967AE",
        "#1D7A6C"
      ],
      "opacity": 0.166,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 53,
        "max": 81
      },
      "travel": {
        "x": -7,
        "y": 14
      },
      "position": {
        "x": 21,
        "y": 6
      },
      "blur": 0,
      "glow": 0,
      "rotation": -14,
      "depth": 0.54,
      "seed": 203838,
      "length": 121
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "harbor-fog-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=harbor-fog-light`.
