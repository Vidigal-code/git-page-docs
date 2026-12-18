# Cobalt Circuit Light

Cobalt circuitry with fast cyan traces (light)

| Field | Value |
| --- | --- |
| Id | `cobalt-circuit-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/cobalt-circuit-light.json`](../templates/cobalt-circuit-light.json) |
| Light/dark pairing | Paired light/dark group: `cobalt-circuit` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5F7FB` |
| `primary` | `#2967AE` |
| `secondary` | `#1F7783` |
| `text` | `#1A212E` |
| `textSecondary` | `#4A515E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4DBE8` |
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
| `cobalt-circuit-grid-1` | `grid` | 1 | `#2967AE`, `#1F7783` |
| `cobalt-circuit-streaks-2` | `streaks` | 7 | `#2967AE`, `#1F7783` |
| `cobalt-circuit-orbs-3` | `orbs` | 4 | `#2967AE`, `#1F7783` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 22%, #FFFFFF 0%, #F5F7FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.59
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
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
      "id": "cobalt-circuit-grid-1",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#2967AE",
        "#1F7783"
      ],
      "opacity": 0.051,
      "size": {
        "min": 50,
        "max": 68
      },
      "duration": {
        "min": 73,
        "max": 104
      },
      "travel": {
        "x": 8,
        "y": 5
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -6,
      "depth": 0.54,
      "seed": 204100
    },
    {
      "id": "cobalt-circuit-streaks-2",
      "kind": "streaks",
      "count": 7,
      "colors": [
        "#2967AE",
        "#1F7783"
      ],
      "opacity": 0.205,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 55,
        "max": 84
      },
      "travel": {
        "x": -10,
        "y": 15
      },
      "position": {
        "x": 4,
        "y": 8
      },
      "blur": 0,
      "glow": 0,
      "rotation": -17,
      "depth": 0.55,
      "seed": 204119,
      "length": 113
    },
    {
      "id": "cobalt-circuit-orbs-3",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#2967AE",
        "#1F7783"
      ],
      "opacity": 0.077,
      "size": {
        "min": 250,
        "max": 462
      },
      "duration": {
        "min": 49,
        "max": 68
      },
      "travel": {
        "x": 13,
        "y": -1
      },
      "position": {
        "x": 3,
        "y": 16
      },
      "blur": 52,
      "glow": 0,
      "rotation": 0,
      "depth": 0.95,
      "seed": 204138
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "cobalt-circuit-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=cobalt-circuit-light`.
