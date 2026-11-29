# Pollen Field Light

Warm particles across a spacious field (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `pollen-field-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/pollen-field-light.json`](../templates/pollen-field-light.json) |
| Light/dark pairing | Paired light/dark group: `pollen-field` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FFF9F2` |
| `primary` | `#946014` |
| `secondary` | `#AC5062` |
| `text` | `#302620` |
| `textSecondary` | `#66584F` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E5D9C7` |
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
| `pollen-field-stars-1` | `stars` | 16 | `#946014` |
| `pollen-field-orbs-2` | `orbs` | 4 | `#AC5062` |
| `pollen-field-streaks-3` | `streaks` | 4 | `#946014` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 26% 12%, #FBF1EC 0%, #FFF9F2 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.58
  },
  "parallax": {
    "enabled": true,
    "pointer": 12,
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
      "id": "pollen-field-stars-1",
      "kind": "stars",
      "count": 16,
      "colors": [
        "#946014"
      ],
      "opacity": 0.285,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 45,
        "max": 78
      },
      "travel": {
        "x": 4,
        "y": -19
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 6,
      "rotation": 0,
      "depth": 1.2,
      "seed": 203400
    },
    {
      "id": "pollen-field-orbs-2",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#AC5062"
      ],
      "opacity": 0.112,
      "size": {
        "min": 110,
        "max": 220
      },
      "duration": {
        "min": 60,
        "max": 90
      },
      "travel": {
        "x": 10,
        "y": -8
      },
      "position": {
        "x": -4,
        "y": 5
      },
      "blur": 30,
      "glow": 0,
      "rotation": 0,
      "depth": 0.6,
      "seed": 203419
    },
    {
      "id": "pollen-field-streaks-3",
      "kind": "streaks",
      "count": 4,
      "colors": [
        "#946014"
      ],
      "opacity": 0.143,
      "size": {
        "min": 2,
        "max": 3
      },
      "duration": {
        "min": 70,
        "max": 100
      },
      "travel": {
        "x": -6,
        "y": -14
      },
      "position": {
        "x": 4,
        "y": -3
      },
      "blur": 0,
      "glow": 0,
      "rotation": 12,
      "depth": 0.35,
      "seed": 203438,
      "length": 55
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "pollen-field-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=pollen-field-light`.
