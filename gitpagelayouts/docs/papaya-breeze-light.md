# Papaya Breeze Light

Papaya glow with a fresh green breeze (light)

| Field | Value |
| --- | --- |
| Id | `papaya-breeze-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/papaya-breeze-light.json`](../templates/papaya-breeze-light.json) |
| Light/dark pairing | Paired light/dark group: `papaya-breeze` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF7F5` |
| `primary` | `#996024` |
| `secondary` | `#56781C` |
| `text` | `#2E221A` |
| `textSecondary` | `#5E534A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8DDD4` |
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
| `papaya-breeze-orbs-1` | `orbs` | 4 | `#996024`, `#56781C` |
| `papaya-breeze-stars-2` | `stars` | 26 | `#996024`, `#56781C` |
| `papaya-breeze-waves-3` | `waves` | 3 | `#996024`, `#56781C` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 22%, #FFFFFF 0%, #FBF7F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.58
  },
  "parallax": {
    "enabled": true,
    "pointer": 22,
    "scroll": 0.038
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
      "id": "papaya-breeze-orbs-1",
      "kind": "orbs",
      "count": 4,
      "colors": [
        "#996024",
        "#56781C"
      ],
      "opacity": 0.096,
      "size": {
        "min": 234,
        "max": 404
      },
      "duration": {
        "min": 42,
        "max": 72
      },
      "travel": {
        "x": 14,
        "y": 7
      },
      "position": {
        "x": 22,
        "y": -3
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 0.7,
      "seed": 206800
    },
    {
      "id": "papaya-breeze-stars-2",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#996024",
        "#56781C"
      ],
      "opacity": 0.275,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 65,
        "max": 89
      },
      "travel": {
        "x": 15,
        "y": -8
      },
      "position": {
        "x": 24,
        "y": 15
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.46,
      "seed": 206819
    },
    {
      "id": "papaya-breeze-waves-3",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#996024",
        "#56781C"
      ],
      "opacity": 0.115,
      "size": {
        "min": 334,
        "max": 646
      },
      "duration": {
        "min": 55,
        "max": 76
      },
      "travel": {
        "x": 17,
        "y": 8
      },
      "position": {
        "x": 36,
        "y": 4
      },
      "blur": 0,
      "glow": 0,
      "rotation": -2,
      "depth": 0.69,
      "seed": 206838
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "papaya-breeze-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=papaya-breeze-light`.
