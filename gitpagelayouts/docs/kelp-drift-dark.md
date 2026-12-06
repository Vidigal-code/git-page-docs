# Kelp Drift Dark

Underwater ribbons and suspended light (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `kelp-drift-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/kelp-drift-dark.json`](../templates/kelp-drift-dark.json) |
| Light/dark pairing | Paired light/dark group: `kelp-drift` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#071C22` |
| `primary` | `#5EEAD4` |
| `secondary` | `#A7F3D0` |
| `text` | `#EAF2FA` |
| `textSecondary` | `#B8C8D5` |
| `cardBackground` | `#1D3036` |
| `cardBorder` | `#25625F` |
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
| `kelp-drift-waves-1` | `waves` | 4 | `#5EEAD4` |
| `kelp-drift-orbs-2` | `orbs` | 3 | `#5EEAD4`, `#A7F3D0` |
| `kelp-drift-streaks-3` | `streaks` | 6 | `#A7F3D0` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 62% 15%, #1D3A3A 0%, #071C22 78%)",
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
        "#5EEAD4"
      ],
      "opacity": 0.18,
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
        "#5EEAD4",
        "#A7F3D0"
      ],
      "opacity": 0.2,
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
        "#A7F3D0"
      ],
      "opacity": 0.28,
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
{ "site": { "defaultTheme": "kelp-drift-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=kelp-drift-dark`.
