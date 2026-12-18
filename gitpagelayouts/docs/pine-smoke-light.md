# Pine Smoke Light

Pine shadows and drifting grey smoke (light)

| Field | Value |
| --- | --- |
| Id | `pine-smoke-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/pine-smoke-light.json`](../templates/pine-smoke-light.json) |
| Light/dark pairing | Paired light/dark group: `pine-smoke` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5FBF8` |
| `primary` | `#1D7C57` |
| `secondary` | `#4E6888` |
| `text` | `#1A2E24` |
| `textSecondary` | `#4A5E54` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E8DE` |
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
| `pine-smoke-streaks-1` | `streaks` | 9 | `#1D7C57`, `#4E6888` |
| `pine-smoke-orbs-2` | `orbs` | 3 | `#1D7C57`, `#4E6888` |
| `pine-smoke-waves-3` | `waves` | 3 | `#1D7C57`, `#4E6888` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 10%, #FFFFFF 0%, #F5FBF8 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.64
  },
  "parallax": {
    "enabled": true,
    "pointer": 16,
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
      "id": "pine-smoke-streaks-1",
      "kind": "streaks",
      "count": 9,
      "colors": [
        "#1D7C57",
        "#4E6888"
      ],
      "opacity": 0.173,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 52,
        "max": 88
      },
      "travel": {
        "x": -6,
        "y": 16
      },
      "position": {
        "x": 14,
        "y": 16
      },
      "blur": 0,
      "glow": 0,
      "rotation": -20,
      "depth": 0.77,
      "seed": 204800,
      "length": 112
    },
    {
      "id": "pine-smoke-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#1D7C57",
        "#4E6888"
      ],
      "opacity": 0.128,
      "size": {
        "min": 228,
        "max": 407
      },
      "duration": {
        "min": 50,
        "max": 70
      },
      "travel": {
        "x": 13,
        "y": 6
      },
      "position": {
        "x": 16,
        "y": -5
      },
      "blur": 49,
      "glow": 0,
      "rotation": 0,
      "depth": 1.32,
      "seed": 204819
    },
    {
      "id": "pine-smoke-waves-3",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#1D7C57",
        "#4E6888"
      ],
      "opacity": 0.122,
      "size": {
        "min": 361,
        "max": 615
      },
      "duration": {
        "min": 53,
        "max": 81
      },
      "travel": {
        "x": 21,
        "y": 12
      },
      "position": {
        "x": 9,
        "y": 7
      },
      "blur": 0,
      "glow": 2,
      "rotation": 8,
      "depth": 0.95,
      "seed": 204838
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "pine-smoke-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=pine-smoke-light`.
