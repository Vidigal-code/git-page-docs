# Ceramic Wave Light

Glazed undulations with rounded highlights (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `ceramic-wave-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/ceramic-wave-light.json`](../templates/ceramic-wave-light.json) |
| Light/dark pairing | Paired light/dark group: `ceramic-wave` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F8F8F5` |
| `primary` | `#3E719F` |
| `secondary` | `#A55D31` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#CBD9E5` |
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
| `ceramic-wave-waves-1` | `waves` | 6 | `#3E719F`, `#A55D31` |
| `ceramic-wave-orbs-2` | `orbs` | 5 | `#3E719F`, `#A55D31` |
| `ceramic-wave-stars-3` | `stars` | 13 | `#3E719F`, `#A55D31` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 70% 15%, #FFFFFF 0%, #F8F8F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.76
  },
  "parallax": {
    "enabled": true,
    "pointer": 23,
    "scroll": 0.065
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
      "id": "ceramic-wave-waves-1",
      "kind": "waves",
      "count": 6,
      "colors": [
        "#3E719F",
        "#A55D31"
      ],
      "opacity": 0.143,
      "size": {
        "min": 300,
        "max": 722
      },
      "duration": {
        "min": 44,
        "max": 79
      },
      "travel": {
        "x": 29,
        "y": 12
      },
      "position": {
        "x": -1,
        "y": 20
      },
      "blur": 0,
      "glow": 2,
      "rotation": -14,
      "depth": 0.55,
      "seed": 10919
    },
    {
      "id": "ceramic-wave-orbs-2",
      "kind": "orbs",
      "count": 5,
      "colors": [
        "#3E719F",
        "#A55D31"
      ],
      "opacity": 0.109,
      "size": {
        "min": 180,
        "max": 472
      },
      "duration": {
        "min": 42,
        "max": 73
      },
      "travel": {
        "x": 14,
        "y": 12
      },
      "position": {
        "x": 22,
        "y": -2
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.97,
      "seed": 10938
    },
    {
      "id": "ceramic-wave-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#3E719F",
        "#A55D31"
      ],
      "opacity": 0.189,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 83
      },
      "travel": {
        "x": 19,
        "y": -14
      },
      "position": {
        "x": 45,
        "y": 11
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10957
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "ceramic-wave-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=ceramic-wave-light`.
