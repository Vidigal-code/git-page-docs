# Opaline Fog Light

Soft opal layers in a drifting mist (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `opaline-fog-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/opaline-fog-light.json`](../templates/opaline-fog-light.json) |
| Light/dark pairing | Paired light/dark group: `opaline-fog` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F6F8FC` |
| `primary` | `#2563A6` |
| `secondary` | `#8454B3` |
| `text` | `#17283A` |
| `textSecondary` | `#526478` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#CBDAEA` |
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
| `opaline-fog-orbs-1` | `orbs` | 4 | `#2563A6`, `#8454B3` |
| `opaline-fog-waves-2` | `waves` | 3 | `#2563A6` |
| `opaline-fog-stars-3` | `stars` | 10 | `#8454B3` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 20% 14%, #F1F1F9 0%, #F6F8FC 78%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.55
  },
  "parallax": {
    "enabled": true,
    "pointer": 14,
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
      "id": "opaline-fog-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#2563A6",
        "#8454B3"
      ],
      "opacity": 0.136,
      "size": {
        "min": 260,
        "max": 480
      },
      "duration": {
        "min": 48,
        "max": 74
      },
      "travel": {
        "x": 14,
        "y": -8
      },
      "position": {
        "x": -4,
        "y": -4
      },
      "blur": 54,
      "glow": 0,
      "rotation": 0,
      "depth": 0.6,
      "seed": 202700
    },
    {
      "id": "opaline-fog-waves-2",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#2563A6"
      ],
      "opacity": 0.112,
      "size": {
        "min": 380,
        "max": 620
      },
      "duration": {
        "min": 58,
        "max": 90
      },
      "travel": {
        "x": 9,
        "y": 6
      },
      "position": {
        "x": 3,
        "y": 6
      },
      "blur": 0,
      "glow": 0,
      "rotation": -12,
      "depth": 1.25,
      "seed": 202719
    },
    {
      "id": "opaline-fog-stars-3",
      "kind": "stars",
      "count": 10,
      "colors": [
        "#8454B3"
      ],
      "opacity": 0.236,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 66,
        "max": 96
      },
      "travel": {
        "x": 3,
        "y": -4
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.35,
      "seed": 202738
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "opaline-fog-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=opaline-fog-light`.
