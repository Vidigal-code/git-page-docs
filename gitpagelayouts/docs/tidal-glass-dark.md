# Tidal Glass Dark

Clear tidal swells under drifting glass light (dark)

| Field | Value |
| --- | --- |
| Id | `tidal-glass-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/tidal-glass-dark.json`](../templates/tidal-glass-dark.json) |
| Light/dark pairing | Paired light/dark group: `tidal-glass` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F181D` |
| `primary` | `#7DD3FC` |
| `secondary` | `#A5B4FC` |
| `text` | `#F1F6F9` |
| `textSecondary` | `#BECAD0` |
| `cardBackground` | `#1E292F` |
| `cardBorder` | `#465259` |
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
| `tidal-glass-waves-1` | `waves` | 3 | `#7DD3FC`, `#A5B4FC` |
| `tidal-glass-orbs-2` | `orbs` | 3 | `#7DD3FC`, `#A5B4FC` |
| `tidal-glass-stars-3` | `stars` | 23 | `#7DD3FC`, `#A5B4FC` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 22%, #1E292F 0%, #0F181D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.49
  },
  "parallax": {
    "enabled": true,
    "pointer": 19,
    "scroll": 0.047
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
      "id": "tidal-glass-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#7DD3FC",
        "#A5B4FC"
      ],
      "opacity": 0.17,
      "size": {
        "min": 380,
        "max": 640
      },
      "duration": {
        "min": 52,
        "max": 85
      },
      "travel": {
        "x": 22,
        "y": 7
      },
      "position": {
        "x": 24,
        "y": 0
      },
      "blur": 0,
      "glow": 1,
      "rotation": -10,
      "depth": 0.68,
      "seed": 203000
    },
    {
      "id": "tidal-glass-orbs-2",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#7DD3FC",
        "#A5B4FC"
      ],
      "opacity": 0.11,
      "size": {
        "min": 240,
        "max": 442
      },
      "duration": {
        "min": 49,
        "max": 73
      },
      "travel": {
        "x": 10,
        "y": -8
      },
      "position": {
        "x": 33,
        "y": 15
      },
      "blur": 55,
      "glow": 0,
      "rotation": 0,
      "depth": 1.1,
      "seed": 203019
    },
    {
      "id": "tidal-glass-stars-3",
      "kind": "stars",
      "count": 23,
      "colors": [
        "#7DD3FC",
        "#A5B4FC"
      ],
      "opacity": 0.41,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 59,
        "max": 82
      },
      "travel": {
        "x": 3,
        "y": -11
      },
      "position": {
        "x": 36,
        "y": 5
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.55,
      "seed": 203038
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "tidal-glass-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=tidal-glass-dark`.
