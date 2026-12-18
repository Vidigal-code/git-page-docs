# Lilac Harbor Light

Lilac water with a pale morning sky (light)

| Field | Value |
| --- | --- |
| Id | `lilac-harbor-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/lilac-harbor-light.json`](../templates/lilac-harbor-light.json) |
| Light/dark pairing | Paired light/dark group: `lilac-harbor` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#F6F5FB` |
| `primary` | `#4429AE` |
| `secondary` | `#247399` |
| `text` | `#1F1A2E` |
| `textSecondary` | `#4F4A5E` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#D9D4E8` |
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
| `lilac-harbor-waves-1` | `waves` | 4 | `#4429AE`, `#247399` |
| `lilac-harbor-stars-2` | `stars` | 17 | `#4429AE`, `#247399` |
| `lilac-harbor-orbs-3` | `orbs` | 3 | `#4429AE`, `#247399` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 74% 10%, #FFFFFF 0%, #F6F5FB 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.67
  },
  "parallax": {
    "enabled": true,
    "pointer": 19,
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
      "id": "lilac-harbor-waves-1",
      "kind": "waves",
      "count": 4,
      "colors": [
        "#4429AE",
        "#247399"
      ],
      "opacity": 0.141,
      "size": {
        "min": 321,
        "max": 606
      },
      "duration": {
        "min": 47,
        "max": 80
      },
      "travel": {
        "x": 21,
        "y": 11
      },
      "position": {
        "x": 17,
        "y": 15
      },
      "blur": 0,
      "glow": 1,
      "rotation": 16,
      "depth": 0.93,
      "seed": 204900
    },
    {
      "id": "lilac-harbor-stars-2",
      "kind": "stars",
      "count": 17,
      "colors": [
        "#4429AE",
        "#247399"
      ],
      "opacity": 0.23,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 46,
        "max": 81
      },
      "travel": {
        "x": 16,
        "y": -6
      },
      "position": {
        "x": -6,
        "y": 9
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.89,
      "seed": 204919
    },
    {
      "id": "lilac-harbor-orbs-3",
      "kind": "orbs",
      "count": 3,
      "colors": [
        "#4429AE",
        "#247399"
      ],
      "opacity": 0.096,
      "size": {
        "min": 250,
        "max": 477
      },
      "duration": {
        "min": 50,
        "max": 72
      },
      "travel": {
        "x": 11,
        "y": 2
      },
      "position": {
        "x": 29,
        "y": -6
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 1.07,
      "seed": 204938
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "lilac-harbor-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=lilac-harbor-light`.
