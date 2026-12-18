# Plasma Veil Light

Pink plasma veil over a cyan lattice (light)

| Field | Value |
| --- | --- |
| Id | `plasma-veil-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/plasma-veil-light.json`](../templates/plasma-veil-light.json) |
| Light/dark pairing | Paired light/dark group: `plasma-veil` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF5F9` |
| `primary` | `#AE2971` |
| `secondary` | `#1F7783` |
| `text` | `#2E1A27` |
| `textSecondary` | `#5E4A58` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8D4E1` |
| `error` | `#B91C1C` |
| `success` | `#147C3B` |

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
| `plasma-veil-orbs-1` | `orbs` | 4 | `#AE2971`, `#1F7783` |
| `plasma-veil-grid-2` | `grid` | 1 | `#AE2971`, `#1F7783` |
| `plasma-veil-stars-3` | `stars` | 23 | `#AE2971`, `#1F7783` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 22%, #FFFFFF 0%, #FBF5F9 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.67
  },
  "parallax": {
    "enabled": true,
    "pointer": 16,
    "scroll": 0.042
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
      "id": "plasma-veil-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#AE2971",
        "#1F7783"
      ],
      "opacity": 0.083,
      "size": {
        "min": 260,
        "max": 478
      },
      "duration": {
        "min": 49,
        "max": 76
      },
      "travel": {
        "x": 13,
        "y": 3
      },
      "position": {
        "x": -12,
        "y": 2
      },
      "blur": 45,
      "glow": 0,
      "rotation": 0,
      "depth": 0.78,
      "seed": 204700
    },
    {
      "id": "plasma-veil-grid-2",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#AE2971",
        "#1F7783"
      ],
      "opacity": 0.064,
      "size": {
        "min": 54,
        "max": 69
      },
      "duration": {
        "min": 76,
        "max": 105
      },
      "travel": {
        "x": 5,
        "y": 6
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 4,
      "depth": 0.52,
      "seed": 204719
    },
    {
      "id": "plasma-veil-stars-3",
      "kind": "stars",
      "count": 23,
      "colors": [
        "#AE2971",
        "#1F7783"
      ],
      "opacity": 0.243,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 45,
        "max": 80
      },
      "travel": {
        "x": 25,
        "y": -11
      },
      "position": {
        "x": 24,
        "y": 2
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.72,
      "seed": 204738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "plasma-veil-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=plasma-veil-light`.
