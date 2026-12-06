# Orbit Mist Dark

Faint orbital haze with distant points of light (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `orbit-mist-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/orbit-mist-dark.json`](../templates/orbit-mist-dark.json) |
| Light/dark pairing | Paired light/dark group: `orbit-mist` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0C1426` |
| `primary` | `#93C5FD` |
| `secondary` | `#C4B5FD` |
| `text` | `#EAF2FA` |
| `textSecondary` | `#B8C8D5` |
| `cardBackground` | `#22293A` |
| `cardBorder` | `#3A506F` |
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
| `orbit-mist-orbs-1` | `orbs` | 4 | `#C4B5FD` |
| `orbit-mist-stars-2` | `stars` | 14 | `#93C5FD` |
| `orbit-mist-waves-3` | `waves` | 2 | `#93C5FD`, `#C4B5FD` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 32% 16%, #262B44 0%, #0C1426 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.5
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
    "scroll": 0.055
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
      "id": "orbit-mist-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#C4B5FD"
      ],
      "opacity": 0.22,
      "size": {
        "min": 220,
        "max": 460
      },
      "duration": {
        "min": 55,
        "max": 83
      },
      "travel": {
        "x": 14,
        "y": -8
      },
      "position": {
        "x": -8,
        "y": -4
      },
      "blur": 58,
      "glow": 0,
      "rotation": 0,
      "depth": 0.6,
      "seed": 203700
    },
    {
      "id": "orbit-mist-stars-2",
      "kind": "stars",
      "count": 14,
      "colors": [
        "#93C5FD"
      ],
      "opacity": 0.43,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 69,
        "max": 102
      },
      "travel": {
        "x": 4,
        "y": -10
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.35,
      "seed": 203719
    },
    {
      "id": "orbit-mist-waves-3",
      "kind": "waves",
      "count": 2,
      "colors": [
        "#93C5FD",
        "#C4B5FD"
      ],
      "opacity": 0.15,
      "size": {
        "min": 390,
        "max": 610
      },
      "duration": {
        "min": 80,
        "max": 110
      },
      "travel": {
        "x": -7,
        "y": 5
      },
      "position": {
        "x": 9,
        "y": 7
      },
      "blur": 0,
      "glow": 0,
      "rotation": 28,
      "depth": 0.4,
      "seed": 203738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "orbit-mist-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=orbit-mist-dark`.
