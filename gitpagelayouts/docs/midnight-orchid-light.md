# Midnight Orchid Light

Deep orchid glow under a midnight sky (light)

| Field | Value |
| --- | --- |
| Id | `midnight-orchid-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/midnight-orchid-light.json`](../templates/midnight-orchid-light.json) |
| Light/dark pairing | Paired light/dark group: `midnight-orchid` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FAF5FB` |
| `primary` | `#9A29AE` |
| `secondary` | `#2940AE` |
| `text` | `#2B1A2E` |
| `textSecondary` | `#5C4A5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E5D4E8` |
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
| `midnight-orchid-orbs-1` | `orbs` | 4 | `#9A29AE`, `#2940AE` |
| `midnight-orchid-stars-2` | `stars` | 14 | `#9A29AE`, `#2940AE` |
| `midnight-orchid-waves-3` | `waves` | 5 | `#9A29AE`, `#2940AE` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 22% 14%, #FFFFFF 0%, #FAF5FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.55
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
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
      "id": "midnight-orchid-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#9A29AE",
        "#2940AE"
      ],
      "opacity": 0.09,
      "size": {
        "min": 183,
        "max": 470
      },
      "duration": {
        "min": 49,
        "max": 70
      },
      "travel": {
        "x": 12,
        "y": 1
      },
      "position": {
        "x": 9,
        "y": 4
      },
      "blur": 48,
      "glow": 0,
      "rotation": 0,
      "depth": 1.25,
      "seed": 204400
    },
    {
      "id": "midnight-orchid-stars-2",
      "kind": "stars",
      "count": 14,
      "colors": [
        "#9A29AE",
        "#2940AE"
      ],
      "opacity": 0.256,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 52,
        "max": 94
      },
      "travel": {
        "x": 20,
        "y": -12
      },
      "position": {
        "x": -1,
        "y": 13
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.94,
      "seed": 204419
    },
    {
      "id": "midnight-orchid-waves-3",
      "kind": "waves",
      "count": 5,
      "colors": [
        "#9A29AE",
        "#2940AE"
      ],
      "opacity": 0.109,
      "size": {
        "min": 373,
        "max": 610
      },
      "duration": {
        "min": 49,
        "max": 79
      },
      "travel": {
        "x": 13,
        "y": 12
      },
      "position": {
        "x": -8,
        "y": 13
      },
      "blur": 0,
      "glow": 2,
      "rotation": 16,
      "depth": 0.9,
      "seed": 204438
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "midnight-orchid-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=midnight-orchid-light`.
