# Glass Canopy Light

Refracted forms floating above a soft canopy (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `glass-canopy-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/glass-canopy-light.json`](../templates/glass-canopy-light.json) |
| Light/dark pairing | Paired light/dark group: `glass-canopy` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F4FAF7` |
| `primary` | `#28724C` |
| `secondary` | `#396BA9` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#CBDDD4` |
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
| `glass-canopy-waves-1` | `waves` | 3 | `#28724C`, `#396BA9` |
| `glass-canopy-grid-2` | `grid` | 1 | `#396BA9` |
| `glass-canopy-orbs-3` | `orbs` | 3 | `#28724C` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 10%, #ECF4F3 0%, #F4FAF7 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.48
  },
  "parallax": {
    "enabled": true,
    "pointer": 11,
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
      "id": "glass-canopy-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#28724C",
        "#396BA9"
      ],
      "opacity": 0.105,
      "size": {
        "min": 300,
        "max": 560
      },
      "duration": {
        "min": 53,
        "max": 82
      },
      "travel": {
        "x": 11,
        "y": 14
      },
      "position": {
        "x": -5,
        "y": -12
      },
      "blur": 0,
      "glow": 0,
      "rotation": -8,
      "depth": 0.7,
      "seed": 203100
    },
    {
      "id": "glass-canopy-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#396BA9"
      ],
      "opacity": 0.05,
      "size": {
        "min": 66,
        "max": 84
      },
      "duration": {
        "min": 80,
        "max": 108
      },
      "travel": {
        "x": 4,
        "y": -3
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": -7,
      "depth": 0.35,
      "seed": 203119
    },
    {
      "id": "glass-canopy-orbs-3",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#28724C"
      ],
      "opacity": 0.118,
      "size": {
        "min": 200,
        "max": 330
      },
      "duration": {
        "min": 68,
        "max": 100
      },
      "travel": {
        "x": -8,
        "y": 9
      },
      "position": {
        "x": 4,
        "y": 6
      },
      "blur": 62,
      "glow": 0,
      "rotation": 0,
      "depth": 1.3,
      "seed": 203138
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "glass-canopy-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=glass-canopy-light`.
