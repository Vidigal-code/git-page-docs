# Folded Light Dark

Overlapping paper-like planes and light traces (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `folded-light-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/folded-light-dark.json`](../templates/folded-light-dark.json) |
| Light/dark pairing | Paired light/dark group: `folded-light` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#1C1821` |
| `primary` | `#FBCFE8` |
| `secondary` | `#DDD6FE` |
| `text` | `#F2F7FC` |
| `textSecondary` | `#C1CCD8` |
| `cardBackground` | `#2E2A33` |
| `cardBorder` | `#524F56` |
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
| `folded-light-waves-1` | `waves` | 6 | `#FBCFE8`, `#DDD6FE` |
| `folded-light-streaks-2` | `streaks` | 15 | `#FBCFE8`, `#DDD6FE` |
| `folded-light-orbs-3` | `orbs` | 2 | `#FBCFE8`, `#DDD6FE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 25% 15%, #2E2A33 0%, #1C1821 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.55
  },
  "parallax": {
    "enabled": true,
    "pointer": 14,
    "scroll": 0.035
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
      "id": "folded-light-waves-1",
      "kind": "waves",
      "count": 6,
      "colors": [
        "#FBCFE8",
        "#DDD6FE"
      ],
      "opacity": 0.21,
      "size": {
        "min": 300,
        "max": 650
      },
      "duration": {
        "min": 41,
        "max": 76
      },
      "travel": {
        "x": 20,
        "y": 12
      },
      "position": {
        "x": 31,
        "y": -1
      },
      "blur": 0,
      "glow": 2,
      "rotation": 8,
      "depth": 0.55,
      "seed": 10616
    },
    {
      "id": "folded-light-streaks-2",
      "kind": "streaks",
      "count": 15,
      "colors": [
        "#FBCFE8",
        "#DDD6FE"
      ],
      "opacity": 0.4,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 35,
        "max": 64
      },
      "travel": {
        "x": 25,
        "y": -75
      },
      "position": {
        "x": -11,
        "y": 12
      },
      "blur": 0,
      "glow": 5,
      "rotation": 19,
      "depth": 0.97,
      "seed": 10635,
      "length": 33
    },
    {
      "id": "folded-light-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#FBCFE8",
        "#DDD6FE"
      ],
      "opacity": 0.093,
      "size": {
        "min": 180,
        "max": 400
      },
      "duration": {
        "min": 39,
        "max": 70
      },
      "travel": {
        "x": 30,
        "y": 12
      },
      "position": {
        "x": 12,
        "y": 25
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10654
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "folded-light-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=folded-light-dark`.
