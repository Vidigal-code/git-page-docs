# Synaptic Pulse Light

Sparse signal nodes across a subtle network (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `synaptic-pulse-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/synaptic-pulse-light.json`](../templates/synaptic-pulse-light.json) |
| Light/dark pairing | Paired light/dark group: `synaptic-pulse` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FAF6FC` |
| `primary` | `#9A42A6` |
| `secondary` | `#08758F` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E4CCE7` |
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
| `synaptic-pulse-orbs-1` | `orbs` | 4 | `#9A42A6`, `#08758F` |
| `synaptic-pulse-grid-2` | `grid` | 3 | `#9A42A6`, `#08758F` |
| `synaptic-pulse-stars-3` | `stars` | 13 | `#9A42A6`, `#08758F` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 25% 15%, #FFFFFF 0%, #FAF6FC 82%)",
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
      "id": "synaptic-pulse-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#9A42A6",
        "#08758F"
      ],
      "opacity": 0.109,
      "size": {
        "min": 180,
        "max": 400
      },
      "duration": {
        "min": 40,
        "max": 73
      },
      "travel": {
        "x": 28,
        "y": 12
      },
      "position": {
        "x": -13,
        "y": 6
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.55,
      "seed": 10212
    },
    {
      "id": "synaptic-pulse-grid-2",
      "kind": "grid",
      "count": 3,
      "colors": [
        "#9A42A6",
        "#08758F"
      ],
      "opacity": 0.116,
      "size": {
        "min": 250,
        "max": 500
      },
      "duration": {
        "min": 47,
        "max": 83
      },
      "travel": {
        "x": 13,
        "y": 12
      },
      "position": {
        "x": 10,
        "y": 19
      },
      "blur": 0,
      "glow": 1,
      "rotation": -9,
      "depth": 0.97,
      "seed": 10231
    },
    {
      "id": "synaptic-pulse-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#9A42A6",
        "#08758F"
      ],
      "opacity": 0.189,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 44,
        "max": 83
      },
      "travel": {
        "x": 18,
        "y": -14
      },
      "position": {
        "x": 33,
        "y": -3
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10250
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "synaptic-pulse-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=synaptic-pulse-light`.
