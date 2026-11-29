# Mycelium Threads Light

Organic threads crossing a sparse lattice (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `mycelium-threads-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/mycelium-threads-light.json`](../templates/mycelium-threads-light.json) |
| Light/dark pairing | Paired light/dark group: `mycelium-threads` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F6F9EE` |
| `primary` | `#4D751C` |
| `secondary` | `#137A76` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4DEC9` |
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
| `mycelium-threads-grid-1` | `grid` | 1 | `#4D751C` |
| `mycelium-threads-streaks-2` | `streaks` | 8 | `#137A76` |
| `mycelium-threads-orbs-3` | `orbs` | 3 | `#4D751C`, `#137A76` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 18% 20%, #ECF3E9 0%, #F6F9EE 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.58
  },
  "parallax": {
    "enabled": true,
    "pointer": 13,
    "scroll": 0.045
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
      "id": "mycelium-threads-grid-1",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#4D751C"
      ],
      "opacity": 0.05,
      "size": {
        "min": 72,
        "max": 96
      },
      "duration": {
        "min": 78,
        "max": 106
      },
      "travel": {
        "x": -4,
        "y": 6
      },
      "position": {
        "x": -2,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 4,
      "depth": 0.4,
      "seed": 203200
    },
    {
      "id": "mycelium-threads-streaks-2",
      "kind": "streaks",
      "count": 8,
      "colors": [
        "#137A76"
      ],
      "opacity": 0.167,
      "size": {
        "min": 2,
        "max": 4
      },
      "duration": {
        "min": 45,
        "max": 74
      },
      "travel": {
        "x": 10,
        "y": -12
      },
      "position": {
        "x": -4,
        "y": 1
      },
      "blur": 0,
      "glow": 0,
      "rotation": 28,
      "depth": 1.2,
      "seed": 203219,
      "length": 100
    },
    {
      "id": "mycelium-threads-orbs-3",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#4D751C",
        "#137A76"
      ],
      "opacity": 0.124,
      "size": {
        "min": 130,
        "max": 240
      },
      "duration": {
        "min": 60,
        "max": 87
      },
      "travel": {
        "x": -7,
        "y": 5
      },
      "position": {
        "x": 7,
        "y": -5
      },
      "blur": 38,
      "glow": 0,
      "rotation": 0,
      "depth": 0.65,
      "seed": 203238
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "mycelium-threads-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=mycelium-threads-light`.
