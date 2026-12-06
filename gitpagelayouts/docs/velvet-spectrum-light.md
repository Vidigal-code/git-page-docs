# Velvet Spectrum Light

Low-light color sweep with scattered glints (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `velvet-spectrum-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/velvet-spectrum-light.json`](../templates/velvet-spectrum-light.json) |
| Light/dark pairing | Paired light/dark group: `velvet-spectrum` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FAF6FB` |
| `primary` | `#7055AD` |
| `secondary` | `#A54882` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D8D1E9` |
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
| `velvet-spectrum-waves-1` | `waves` | 5 | `#7055AD`, `#A54882` |
| `velvet-spectrum-stars-2` | `stars` | 24 | `#7055AD`, `#A54882` |
| `velvet-spectrum-orbs-3` | `orbs` | 2 | `#7055AD`, `#A54882` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FAF6FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.55
  },
  "parallax": {
    "enabled": true,
    "pointer": 14,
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
      "id": "velvet-spectrum-waves-1",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#7055AD",
        "#A54882"
      ],
      "opacity": 0.143,
      "size": {
        "min": 300,
        "max": 650
      },
      "duration": {
        "min": 44,
        "max": 77
      },
      "travel": {
        "x": 24,
        "y": 12
      },
      "position": {
        "x": -11,
        "y": 20
      },
      "blur": 0,
      "glow": 2,
      "rotation": 21,
      "depth": 0.55,
      "seed": 11424
    },
    {
      "id": "velvet-spectrum-stars-2",
      "kind": "stars",
      "count": 24,
      "colors": [
        "#7055AD",
        "#A54882"
      ],
      "opacity": 0.326,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 81
      },
      "travel": {
        "x": 29,
        "y": -14
      },
      "position": {
        "x": 12,
        "y": -2
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.97,
      "seed": 11443
    },
    {
      "id": "velvet-spectrum-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#7055AD",
        "#A54882"
      ],
      "opacity": 0.063,
      "size": {
        "min": 180,
        "max": 400
      },
      "duration": {
        "min": 42,
        "max": 71
      },
      "travel": {
        "x": 14,
        "y": 12
      },
      "position": {
        "x": 35,
        "y": 11
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 1.39,
      "seed": 11462
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "velvet-spectrum-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=velvet-spectrum-light`.
