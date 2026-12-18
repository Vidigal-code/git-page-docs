# Frost Fern Light

Frosted ferns and cold bright specks (light)

| Field | Value |
| --- | --- |
| Id | `frost-fern-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/frost-fern-light.json`](../templates/frost-fern-light.json) |
| Light/dark pairing | Paired light/dark group: `frost-fern` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F9FB` |
| `primary` | `#25759B` |
| `secondary` | `#1D7C40` |
| `text` | `#1A292E` |
| `textSecondary` | `#4A595E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E3E8` |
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
| `frost-fern-stars-1` | `stars` | 21 | `#25759B`, `#1D7C40` |
| `frost-fern-waves-2` | `waves` | 3 | `#25759B`, `#1D7C40` |
| `frost-fern-orbs-3` | `orbs` | 4 | `#25759B`, `#1D7C40` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 10%, #FFFFFF 0%, #F5F9FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.53
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
    "scroll": 0.051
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
      "id": "frost-fern-stars-1",
      "kind": "stars",
      "count": 21,
      "colors": [
        "#25759B",
        "#1D7C40"
      ],
      "opacity": 0.256,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 44,
        "max": 81
      },
      "travel": {
        "x": 21,
        "y": -12
      },
      "position": {
        "x": -9,
        "y": -5
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.5,
      "seed": 205500
    },
    {
      "id": "frost-fern-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#25759B",
        "#1D7C40"
      ],
      "opacity": 0.128,
      "size": {
        "min": 316,
        "max": 602
      },
      "duration": {
        "min": 48,
        "max": 87
      },
      "travel": {
        "x": 22,
        "y": 7
      },
      "position": {
        "x": 28,
        "y": 7
      },
      "blur": 0,
      "glow": 0,
      "rotation": -8,
      "depth": 1.07,
      "seed": 205519
    },
    {
      "id": "frost-fern-orbs-3",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#25759B",
        "#1D7C40"
      ],
      "opacity": 0.09,
      "size": {
        "min": 221,
        "max": 416
      },
      "duration": {
        "min": 50,
        "max": 76
      },
      "travel": {
        "x": 10,
        "y": 10
      },
      "position": {
        "x": 0,
        "y": 7
      },
      "blur": 43,
      "glow": 0,
      "rotation": 0,
      "depth": 0.65,
      "seed": 205538
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "frost-fern-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=frost-fern-light`.
