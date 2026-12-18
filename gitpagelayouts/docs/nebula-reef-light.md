# Nebula Reef Light

Reef teal crossed by a pink nebula (light)

| Field | Value |
| --- | --- |
| Id | `nebula-reef-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/nebula-reef-light.json`](../templates/nebula-reef-light.json) |
| Light/dark pairing | Paired light/dark group: `nebula-reef` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F5FBFB` |
| `primary` | `#1D7C6D` |
| `secondary` | `#AE2971` |
| `text` | `#1A2E2E` |
| `textSecondary` | `#4A5E5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D4E8E8` |
| `error` | `#B91C1C` |
| `success` | `#157E3C` |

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
| `nebula-reef-orbs-1` | `orbs` | 2 | `#1D7C6D`, `#AE2971` |
| `nebula-reef-waves-2` | `waves` | 4 | `#1D7C6D`, `#AE2971` |
| `nebula-reef-stars-3` | `stars` | 15 | `#1D7C6D`, `#AE2971` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 68% 14%, #FFFFFF 0%, #F5FBFB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.63
  },
  "parallax": {
    "enabled": true,
    "pointer": 15,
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
      "id": "nebula-reef-orbs-1",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#1D7C6D",
        "#AE2971"
      ],
      "opacity": 0.115,
      "size": {
        "min": 208,
        "max": 427
      },
      "duration": {
        "min": 47,
        "max": 72
      },
      "travel": {
        "x": 11,
        "y": -10
      },
      "position": {
        "x": 17,
        "y": 21
      },
      "blur": 46,
      "glow": 0,
      "rotation": 0,
      "depth": 1.03,
      "seed": 206300
    },
    {
      "id": "nebula-reef-waves-2",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#1D7C6D",
        "#AE2971"
      ],
      "opacity": 0.122,
      "size": {
        "min": 337,
        "max": 620
      },
      "duration": {
        "min": 48,
        "max": 86
      },
      "travel": {
        "x": 18,
        "y": 8
      },
      "position": {
        "x": -8,
        "y": 1
      },
      "blur": 0,
      "glow": 2,
      "rotation": -7,
      "depth": 1.12,
      "seed": 206319
    },
    {
      "id": "nebula-reef-stars-3",
      "kind": "stars",
      "count": 15,
      "colors": [
        "#1D7C6D",
        "#AE2971"
      ],
      "opacity": 0.262,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 57,
        "max": 85
      },
      "travel": {
        "x": 23,
        "y": -8
      },
      "position": {
        "x": 14,
        "y": 9
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.51,
      "seed": 206338
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "nebula-reef-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=nebula-reef-light`.
