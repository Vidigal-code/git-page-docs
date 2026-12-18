# Polar Neon Dark

Icy neon traces over a polar grid (dark)

| Field | Value |
| --- | --- |
| Id | `polar-neon-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/polar-neon-dark.json`](../templates/polar-neon-dark.json) |
| Light/dark pairing | Paired light/dark group: `polar-neon` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#0F1B1D` |
| `primary` | `#67E8F9` |
| `secondary` | `#BEF264` |
| `text` | `#F1F8F9` |
| `textSecondary` | `#BECDD0` |
| `cardBackground` | `#1E2C2F` |
| `cardBorder` | `#465659` |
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
| `polar-neon-streaks-1` | `streaks` | 6 | `#67E8F9`, `#BEF264` |
| `polar-neon-grid-2` | `grid` | 1 | `#67E8F9`, `#BEF264` |
| `polar-neon-stars-3` | `stars` | 18 | `#67E8F9`, `#BEF264` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 10%, #1E2C2F 0%, #0F1B1D 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.6
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
    "scroll": 0.036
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
      "id": "polar-neon-streaks-1",
      "kind": "streaks",
      "count": 6,
      "colors": [
        "#67E8F9",
        "#BEF264"
      ],
      "opacity": 0.29,
      "size": {
        "min": 2,
        "max": 5
      },
      "duration": {
        "min": 56,
        "max": 85
      },
      "travel": {
        "x": -7,
        "y": 12
      },
      "position": {
        "x": -8,
        "y": -6
      },
      "blur": 0,
      "glow": 0,
      "rotation": -20,
      "depth": 0.67,
      "seed": 203600,
      "length": 126
    },
    {
      "id": "polar-neon-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#67E8F9",
        "#BEF264"
      ],
      "opacity": 0.09,
      "size": {
        "min": 53,
        "max": 64
      },
      "duration": {
        "min": 75,
        "max": 105
      },
      "travel": {
        "x": 6,
        "y": 6
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -7,
      "depth": 0.58,
      "seed": 203619
    },
    {
      "id": "polar-neon-stars-3",
      "kind": "stars",
      "count": 18,
      "colors": [
        "#67E8F9",
        "#BEF264"
      ],
      "opacity": 0.39,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 62,
        "max": 95
      },
      "travel": {
        "x": 13,
        "y": -4
      },
      "position": {
        "x": -12,
        "y": -3
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1,
      "seed": 203638
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "polar-neon-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=polar-neon-dark`.
