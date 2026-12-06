# Satellite Echo Light

Quiet radial haze and distant star signals (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `satellite-echo-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/satellite-echo-light.json`](../templates/satellite-echo-light.json) |
| Light/dark pairing | Paired light/dark group: `satellite-echo` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F4F8FB` |
| `primary` | `#266B9E` |
| `secondary` | `#876014` |
| `text` | `#172436` |
| `textSecondary` | `#46566A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#C4D7E5` |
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
| `satellite-echo-orbs-1` | `orbs` | 6 | `#266B9E`, `#876014` |
| `satellite-echo-stars-2` | `stars` | 26 | `#266B9E`, `#876014` |
| `satellite-echo-stars-3` | `stars` | 13 | `#266B9E`, `#876014` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 15%, #FFFFFF 0%, #F4F8FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.69
  },
  "parallax": {
    "enabled": true,
    "pointer": 20,
    "scroll": 0.055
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
      "id": "satellite-echo-orbs-1",
      "kind": "orbs",
      "count": 6,
      "colors": [
        "#266B9E",
        "#876014"
      ],
      "opacity": 0.109,
      "size": {
        "min": 180,
        "max": 448
      },
      "duration": {
        "min": 42,
        "max": 68
      },
      "travel": {
        "x": 14,
        "y": 12
      },
      "position": {
        "x": 9,
        "y": 20
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.55,
      "seed": 10414
    },
    {
      "id": "satellite-echo-stars-2",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#266B9E",
        "#876014"
      ],
      "opacity": 0.326,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 78
      },
      "travel": {
        "x": 19,
        "y": -14
      },
      "position": {
        "x": 32,
        "y": -2
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.97,
      "seed": 10433
    },
    {
      "id": "satellite-echo-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#266B9E",
        "#876014"
      ],
      "opacity": 0.189,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 46,
        "max": 78
      },
      "travel": {
        "x": 24,
        "y": -14
      },
      "position": {
        "x": -10,
        "y": 11
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 10452
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "satellite-echo-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=satellite-echo-light`.
