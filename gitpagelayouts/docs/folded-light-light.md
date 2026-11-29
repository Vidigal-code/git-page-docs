# Folded Light Light

Overlapping paper-like planes and light traces (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `folded-light-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/folded-light-light.json`](../templates/folded-light-light.json) |
| Light/dark pairing | Paired light/dark group: `folded-light` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FCF8FA` |
| `primary` | `#A34376` |
| `secondary` | `#7256A6` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E6CCDA` |
| `error` | `#B91C1C` |
| `success` | `#15803D` |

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
| `folded-light-waves-1` | `waves` | 6 | `#A34376`, `#7256A6` |
| `folded-light-streaks-2` | `streaks` | 15 | `#A34376`, `#7256A6` |
| `folded-light-orbs-3` | `orbs` | 2 | `#A34376`, `#7256A6` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FCF8FA 82%)",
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
        "#A34376",
        "#7256A6"
      ],
      "opacity": 0.143,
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
        "#A34376",
        "#7256A6"
      ],
      "opacity": 0.272,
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
        "#A34376",
        "#7256A6"
      ],
      "opacity": 0.063,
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
{ "site": { "ThemeDefault": "folded-light-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=folded-light-light`.
