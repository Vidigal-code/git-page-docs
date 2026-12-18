# Peach Nebula Dark

Peach clouds and pale stars in slow drift (dark)

| Field | Value |
| --- | --- |
| Id | `peach-nebula-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/peach-nebula-dark.json`](../templates/peach-nebula-dark.json) |
| Light/dark pairing | Paired light/dark group: `peach-nebula` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#1D120F` |
| `primary` | `#FDC9A8` |
| `secondary` | `#F9A8D4` |
| `text` | `#F9F2F1` |
| `textSecondary` | `#D0C2BE` |
| `cardBackground` | `#2F211E` |
| `cardBorder` | `#594946` |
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
| `peach-nebula-orbs-1` | `orbs` | 2 | `#FDC9A8`, `#F9A8D4` |
| `peach-nebula-stars-2` | `stars` | 17 | `#FDC9A8`, `#F9A8D4` |
| `peach-nebula-waves-3` | `waves` | 3 | `#FDC9A8`, `#F9A8D4` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 30% 18%, #2F211E 0%, #1D120F 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.5
  },
  "parallax": {
    "enabled": true,
    "pointer": 17,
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
      "id": "peach-nebula-orbs-1",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#FDC9A8",
        "#F9A8D4"
      ],
      "opacity": 0.14,
      "size": {
        "min": 225,
        "max": 460
      },
      "duration": {
        "min": 49,
        "max": 75
      },
      "travel": {
        "x": 13,
        "y": -3
      },
      "position": {
        "x": 14,
        "y": 3
      },
      "blur": 54,
      "glow": 0,
      "rotation": 0,
      "depth": 1.04,
      "seed": 203400
    },
    {
      "id": "peach-nebula-stars-2",
      "kind": "stars",
      "count": 17,
      "colors": [
        "#FDC9A8",
        "#F9A8D4"
      ],
      "opacity": 0.47,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 58,
        "max": 80
      },
      "travel": {
        "x": 23,
        "y": -10
      },
      "position": {
        "x": 32,
        "y": 16
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.61,
      "seed": 203419
    },
    {
      "id": "peach-nebula-waves-3",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#FDC9A8",
        "#F9A8D4"
      ],
      "opacity": 0.2,
      "size": {
        "min": 366,
        "max": 605
      },
      "duration": {
        "min": 54,
        "max": 78
      },
      "travel": {
        "x": 21,
        "y": 12
      },
      "position": {
        "x": 2,
        "y": 17
      },
      "blur": 0,
      "glow": 1,
      "rotation": 15,
      "depth": 0.81,
      "seed": 203438
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "peach-nebula-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=peach-nebula-dark`.
