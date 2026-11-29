# Honeycomb Glow Light

Warm luminous lattice and floating highlights (light; 2027-inspired)

| Field | Value |
| --- | --- |
| Id | `honeycomb-glow-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/honeycomb-glow-light.json`](../templates/honeycomb-glow-light.json) |
| Light/dark pairing | Paired light/dark group: `honeycomb-glow` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FCFAF0` |
| `primary` | `#946B18` |
| `secondary` | `#26785F` |
| `text` | `#30251F` |
| `textSecondary` | `#5B5049` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E2D7C1` |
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
| `honeycomb-glow-grid-1` | `grid` | 4 | `#946B18`, `#26785F` |
| `honeycomb-glow-orbs-2` | `orbs` | 5 | `#946B18`, `#26785F` |
| `honeycomb-glow-stars-3` | `stars` | 13 | `#946B18`, `#26785F` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 55% 15%, #FFFFFF 0%, #FCFAF0 82%)",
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
      "id": "honeycomb-glow-grid-1",
      "kind": "grid",
      "count": 4,
      "colors": [
        "#946B18",
        "#26785F"
      ],
      "opacity": 0.116,
      "size": {
        "min": 250,
        "max": 548
      },
      "duration": {
        "min": 47,
        "max": 79
      },
      "travel": {
        "x": 18,
        "y": 12
      },
      "position": {
        "x": 32,
        "y": 6
      },
      "blur": 0,
      "glow": 1,
      "rotation": 7,
      "depth": 0.55,
      "seed": 11222
    },
    {
      "id": "honeycomb-glow-orbs-2",
      "kind": "orbs",
      "count": 5,
      "colors": [
        "#946B18",
        "#26785F"
      ],
      "opacity": 0.109,
      "size": {
        "min": 180,
        "max": 448
      },
      "duration": {
        "min": 40,
        "max": 69
      },
      "travel": {
        "x": 23,
        "y": 12
      },
      "position": {
        "x": -10,
        "y": 19
      },
      "blur": 42,
      "glow": 0,
      "rotation": 0,
      "depth": 0.97,
      "seed": 11241
    },
    {
      "id": "honeycomb-glow-stars-3",
      "kind": "stars",
      "count": 13,
      "colors": [
        "#946B18",
        "#26785F"
      ],
      "opacity": 0.189,
      "size": {
        "min": 1,
        "max": 3
      },
      "duration": {
        "min": 44,
        "max": 79
      },
      "travel": {
        "x": 28,
        "y": -14
      },
      "position": {
        "x": 13,
        "y": -3
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 1.39,
      "seed": 11260
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "ThemeDefault": "honeycomb-glow-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=honeycomb-glow-light`.
