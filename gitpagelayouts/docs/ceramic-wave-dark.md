# Ceramic Wave Dark

Glazed undulations with rounded highlights (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `ceramic-wave-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/ceramic-wave-dark.json`](../templates/ceramic-wave-dark.json) |
| Light/dark pairing | Paired light/dark group: `ceramic-wave` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#192027` |
| `primary` | `#A5D8FF` |
| `secondary` | `#F9C7A0` |
| `text` | `#F2F7FC` |
| `textSecondary` | `#C1CCD8` |
| `cardBackground` | `#2B3238` |
| `cardBorder` | `#50565B` |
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
| `ceramic-wave-waves-1` | `waves` | 6 | `#A5D8FF`, `#F9C7A0` |
| `ceramic-wave-orbs-2` | `orbs` | 5 | `#A5D8FF`, `#F9C7A0` |
| `ceramic-wave-stars-3` | `stars` | 13 | `#A5D8FF`, `#F9C7A0` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 70% 15%, #2B3238 0%, #192027 82%)",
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
        "#A5D8FF",
        "#F9C7A0"
      ],
      "opacity": 0.21,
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
        "#A5D8FF",
        "#F9C7A0"
      ],
      "opacity": 0.16,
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
        "#A5D8FF",
        "#F9C7A0"
      ],
      "opacity": 0.278,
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
{ "site": { "ThemeDefault": "ceramic-wave-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=ceramic-wave-dark`.
