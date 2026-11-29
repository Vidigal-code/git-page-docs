# Kelp Drift Light

Underwater ribbons and suspended light (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `kelp-drift-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/kelp-drift-light.json`](../templates/kelp-drift-light.json) |
| Light/dark pairing | Paired light/dark group: `kelp-drift` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#EFF9F7` |
| `primary` | `#147D78` |
| `secondary` | `#37785F` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#C7E0DF` |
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
| `kelp-drift-waves-1` | `waves` | 4 | `#147D78` |
| `kelp-drift-orbs-2` | `orbs` | 3 | `#147D78`, `#37785F` |
| `kelp-drift-streaks-3` | `streaks` | 6 | `#37785F` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 62% 15%, #E7F3F0 0%, #EFF9F7 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.52
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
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
      "id": "kelp-drift-waves-1",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#147D78"
      ],
      "opacity": 0.112,
      "size": {
        "min": 270,
        "max": 480
      },
      "duration": {
        "min": 56,
        "max": 90
      },
      "travel": {
        "x": 14,
        "y": -16
      },
      "position": {
        "x": -7,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 24,
      "depth": 1.25,
      "seed": 203300
    },
    {
      "id": "kelp-drift-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#147D78",
        "#37785F"
      ],
      "opacity": 0.124,
      "size": {
        "min": 180,
        "max": 330
      },
      "duration": {
        "min": 65,
        "max": 95
      },
      "travel": {
        "x": -8,
        "y": 8
      },
      "position": {
        "x": 5,
        "y": 9
      },
      "blur": 55,
      "glow": 0,
      "rotation": 0,
      "depth": 0.55,
      "seed": 203319
    },
    {
      "id": "kelp-drift-streaks-3",
      "kind": "streaks",
      "count": 6,
      "colors": [
        "#37785F"
      ],
      "opacity": 0.174,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 52,
        "max": 82
      },
      "travel": {
        "x": 9,
        "y": -20
      },
      "position": {
        "x": -2,
        "y": 4
      },
      "blur": 0,
      "glow": 0,
      "rotation": 12,
      "depth": 0.9,
      "seed": 203338,
      "length": 90
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "kelp-drift-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=kelp-drift-light`.
