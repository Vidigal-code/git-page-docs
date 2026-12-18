# Ink Lagoon Light

Ink blue lagoon with teal undertow (light)

| Field | Value |
| --- | --- |
| Id | `ink-lagoon-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/ink-lagoon-light.json`](../templates/ink-lagoon-light.json) |
| Light/dark pairing | Paired light/dark group: `ink-lagoon` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F5FB` |
| `primary` | `#2940AE` |
| `secondary` | `#1C786A` |
| `text` | `#1A1B2E` |
| `textSecondary` | `#4A4B5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4D5E8` |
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
| `ink-lagoon-waves-1` | `waves` | 4 | `#2940AE`, `#1C786A` |
| `ink-lagoon-orbs-2` | `orbs` | 3 | `#2940AE`, `#1C786A` |
| `ink-lagoon-streaks-3` | `streaks` | 9 | `#2940AE`, `#1C786A` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 10%, #FFFFFF 0%, #F5F5FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.48
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
    "scroll": 0.046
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
      "id": "ink-lagoon-waves-1",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#2940AE",
        "#1C786A"
      ],
      "opacity": 0.115,
      "size": {
        "min": 350,
        "max": 614
      },
      "duration": {
        "min": 55,
        "max": 79
      },
      "travel": {
        "x": 21,
        "y": 11
      },
      "position": {
        "x": 30,
        "y": 10
      },
      "blur": 0,
      "glow": 2,
      "rotation": 11,
      "depth": 0.54,
      "seed": 205300
    },
    {
      "id": "ink-lagoon-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#2940AE",
        "#1C786A"
      ],
      "opacity": 0.128,
      "size": {
        "min": 188,
        "max": 405
      },
      "duration": {
        "min": 48,
        "max": 70
      },
      "travel": {
        "x": 16,
        "y": 7
      },
      "position": {
        "x": 11,
        "y": 17
      },
      "blur": 55,
      "glow": 0,
      "rotation": 0,
      "depth": 0.63,
      "seed": 205319
    },
    {
      "id": "ink-lagoon-streaks-3",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#2940AE",
        "#1C786A"
      ],
      "opacity": 0.154,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 57,
        "max": 88
      },
      "travel": {
        "x": -10,
        "y": 13
      },
      "position": {
        "x": 9,
        "y": -5
      },
      "blur": 0,
      "glow": 0,
      "rotation": -20,
      "depth": 0.71,
      "seed": 205338,
      "length": 138
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "ink-lagoon-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=ink-lagoon-light`.
