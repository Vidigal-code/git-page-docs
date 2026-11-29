# Canyon Strata Dark

Layered contours and mineral trails (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `canyon-strata-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/canyon-strata-dark.json`](../templates/canyon-strata-dark.json) |
| Light/dark pairing | Paired light/dark group: `canyon-strata` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#241817` |
| `primary` | `#FDBA74` |
| `secondary` | `#F9A8D4` |
| `text` | `#F9F1EB` |
| `textSecondary` | `#D3C0B8` |
| `cardBackground` | `#382D2C` |
| `cardBorder` | `#6E4F37` |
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
| `canyon-strata-waves-1` | `waves` | 4 | `#FDBA74` |
| `canyon-strata-streaks-2` | `streaks` | 6 | `#F9A8D4` |
| `canyon-strata-orbs-3` | `orbs` | 2 | `#FDBA74`, `#F9A8D4` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 20% 26%, #422C31 0%, #241817 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.48
  },
  "parallax": {
    "enabled": true,
    "pointer": 10,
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
      "id": "canyon-strata-waves-1",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#FDBA74"
      ],
      "opacity": 0.16,
      "size": {
        "min": 400,
        "max": 700
      },
      "duration": {
        "min": 62,
        "max": 98
      },
      "travel": {
        "x": 10,
        "y": 2
      },
      "position": {
        "x": -5,
        "y": 14
      },
      "blur": 0,
      "glow": 0,
      "rotation": -24,
      "depth": 0.7,
      "seed": 203500
    },
    {
      "id": "canyon-strata-streaks-2",
      "kind": "streaks",
      "count": 6,
      "colors": [
        "#F9A8D4"
      ],
      "opacity": 0.28,
      "size": {
        "min": 3,
        "max": 6
      },
      "duration": {
        "min": 48,
        "max": 80
      },
      "travel": {
        "x": 16,
        "y": -6
      },
      "position": {
        "x": 6,
        "y": -3
      },
      "blur": 0,
      "glow": 0,
      "rotation": 40,
      "depth": 1.3,
      "seed": 203519,
      "length": 150
    },
    {
      "id": "canyon-strata-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#FDBA74",
        "#F9A8D4"
      ],
      "opacity": 0.16,
      "size": {
        "min": 230,
        "max": 380
      },
      "duration": {
        "min": 72,
        "max": 104
      },
      "travel": {
        "x": -7,
        "y": 5
      },
      "position": {
        "x": -7,
        "y": -6
      },
      "blur": 50,
      "glow": 0,
      "rotation": 0,
      "depth": 0.4,
      "seed": 203538
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "canyon-strata-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=canyon-strata-dark`.
