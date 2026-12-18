# Brass Orbit Light

Brass rings and sparks in slow orbit (light)

| Field | Value |
| --- | --- |
| Id | `brass-orbit-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/brass-orbit-light.json`](../templates/brass-orbit-light.json) |
| Light/dark pairing | Paired light/dark group: `brass-orbit` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF9F5` |
| `primary` | `#7C6D1D` |
| `secondary` | `#9B6125` |
| `text` | `#2E291A` |
| `textSecondary` | `#5E594A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8E3D4` |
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
| `brass-orbit-orbs-1` | `orbs` | 4 | `#7C6D1D`, `#9B6125` |
| `brass-orbit-stars-2` | `stars` | 23 | `#7C6D1D`, `#9B6125` |
| `brass-orbit-grid-3` | `grid` | 1 | `#7C6D1D`, `#9B6125` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 14%, #FFFFFF 0%, #FBF9F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.54
  },
  "parallax": {
    "enabled": true,
    "pointer": 21,
    "scroll": 0.056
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
      "id": "brass-orbit-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#7C6D1D",
        "#9B6125"
      ],
      "opacity": 0.077,
      "size": {
        "min": 209,
        "max": 456
      },
      "duration": {
        "min": 45,
        "max": 72
      },
      "travel": {
        "x": 15,
        "y": -5
      },
      "position": {
        "x": -6,
        "y": 0
      },
      "blur": 49,
      "glow": 0,
      "rotation": 0,
      "depth": 0.69,
      "seed": 205000
    },
    {
      "id": "brass-orbit-stars-2",
      "kind": "stars",
      "count": 23,
      "colors": [
        "#7C6D1D",
        "#9B6125"
      ],
      "opacity": 0.288,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 52,
        "max": 88
      },
      "travel": {
        "x": 25,
        "y": -4
      },
      "position": {
        "x": 0,
        "y": 12
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.37,
      "seed": 205019
    },
    {
      "id": "brass-orbit-grid-3",
      "kind": "grid",
      "count": 1,
      "colors": [
        "#7C6D1D",
        "#9B6125"
      ],
      "opacity": 0.058,
      "size": {
        "min": 50,
        "max": 67
      },
      "duration": {
        "min": 74,
        "max": 100
      },
      "travel": {
        "x": 7,
        "y": 3
      },
      "position": {
        "x": 0,
        "y": 0
      },
      "blur": 0,
      "glow": 0,
      "rotation": 2,
      "depth": 0.44,
      "seed": 205038
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "brass-orbit-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=brass-orbit-light`.
