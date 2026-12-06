# Contour Mesh Dark

Topographic lines with layered green depth (dark; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `contour-mesh-dark` |
| Mode | `dark` |
| Author | Kauan Vidigal |
| Template | [`templates/contour-mesh-dark.json`](../templates/contour-mesh-dark.json) |
| Light/dark pairing | Paired light/dark group: `contour-mesh` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#121B22` |
| `primary` | `#6EE7B7` |
| `secondary` | `#93C5FD` |
| `text` | `#F2F7FC` |
| `textSecondary` | `#C1CCD8` |
| `cardBackground` | `#252D34` |
| `cardBorder` | `#4B5257` |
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
| `contour-mesh-grid-1` | `grid` | 3 | `#6EE7B7`, `#93C5FD` |
| `contour-mesh-waves-2` | `waves` | 5 | `#6EE7B7`, `#93C5FD` |
| `contour-mesh-orbs-3` | `orbs` | 2 | `#6EE7B7`, `#93C5FD` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 70% 15%, #252D34 0%, #121B22 82%)",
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
      "id": "contour-mesh-grid-1",
      "kind": "grid",
      "count": 3,
      "colors": [
        "#6EE7B7",
        "#93C5FD"
      ],
      "opacity": 0.17,
      "size": {
        "min": 250,
        "max": 572
      },
      "duration": {
        "min": 45,
        "max": 79
      },
      "travel": {
        "x": 17,
        "y": 12
      },
      "position": {
        "x": 20,
        "y": -8
      },
      "blur": 0,
      "glow": 1,
      "rotation": 1,
      "depth": 0.55,
      "seed": 10515
    },
    {
      "id": "contour-mesh-waves-2",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#6EE7B7",
        "#93C5FD"
      ],
      "opacity": 0.21,
      "size": {
        "min": 300,
        "max": 722
      },
      "duration": {
        "min": 40,
        "max": 75
      },
      "travel": {
        "x": 22,
        "y": 12
      },
      "position": {
        "x": 43,
        "y": 5
      },
      "blur": 0,
      "glow": 2,
      "rotation": 12,
      "depth": 0.97,
      "seed": 10534
    },
    {
      "id": "contour-mesh-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#6EE7B7",
        "#93C5FD"
      ],
      "opacity": 0.093,
      "size": {
        "min": 180,
        "max": 472
      },
      "duration": {
        "min": 38,
        "max": 69
      },
      "travel": {
        "x": 27,
        "y": 12
      },
      "position": {
        "x": 1,
        "y": 18
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10553
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "contour-mesh-dark" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=contour-mesh-dark`.
