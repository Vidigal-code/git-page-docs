# Sunlit Linen Light

Sunlit linen folds with warm dust (light)

| Field | Value |
| --- | --- |
| Id | `sunlit-linen-light` |
| Mode | `light` |
| Author | Kauan Vidigal |
| Template | [`templates/sunlit-linen-light.json`](../templates/sunlit-linen-light.json) |
| Light/dark pairing | Paired light/dark group: `sunlit-linen` |

## Colors

| Token | Value |
| --- | --- |
| `background` | `#FBF9F5` |
| `primary` | `#836B1F` |
| `secondary` | `#AE2939` |
| `text` | `#2E261A` |
| `textSecondary` | `#5E574A` |
| `cardBackground` | `#FFFFFF` |
| `cardBorder` | `#E8E1D4` |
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
| `sunlit-linen-waves-1` | `waves` | 3 | `#836B1F`, `#AE2939` |
| `sunlit-linen-stars-2` | `stars` | 26 | `#836B1F`, `#AE2939` |
| `sunlit-linen-orbs-3` | `orbs` | 2 | `#836B1F`, `#AE2939` |

### Editable preset

The following object is the template's top-level `backgroundEffects`. Customize it in your local template, or use `site.backgroundEffects.overrides` and `site.backgroundEffects.themes[themeId]` in `gitpagedocs/config.json`. Nested settings merge; a supplied `layers` array replaces all layers. Set `site.backgroundEffects.enabled` to `false` to disable every background.

```json
{
  "enabled": true,
  "surface": "radial-gradient(ellipse at 40% 18%, #FFFFFF 0%, #FBF9F5 82%)",
  "opacity": 1,
  "animation": {
    "enabled": true,
    "speed": 0.64
  },
  "parallax": {
    "enabled": true,
    "pointer": 21,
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
      "id": "sunlit-linen-waves-1",
      "kind": "waves",
      "count": 3,
      "colors": [
        "#836B1F",
        "#AE2939"
      ],
      "opacity": 0.128,
      "size": {
        "min": 364,
        "max": 636
      },
      "duration": {
        "min": 57,
        "max": 86
      },
      "travel": {
        "x": 12,
        "y": 9
      },
      "position": {
        "x": 4,
        "y": 13
      },
      "blur": 0,
      "glow": 1,
      "rotation": -7,
      "depth": 1.24,
      "seed": 204300
    },
    {
      "id": "sunlit-linen-stars-2",
      "kind": "stars",
      "count": 26,
      "colors": [
        "#836B1F",
        "#AE2939"
      ],
      "opacity": 0.262,
      "size": {
        "min": 1,
        "max": 4
      },
      "duration": {
        "min": 63,
        "max": 88
      },
      "travel": {
        "x": 13,
        "y": -11
      },
      "position": {
        "x": 15,
        "y": 14
      },
      "blur": 0,
      "glow": 4,
      "rotation": 0,
      "depth": 0.92,
      "seed": 204319
    },
    {
      "id": "sunlit-linen-orbs-3",
      "kind": "orbs",
      "count": 2,
      "colors": [
        "#836B1F",
        "#AE2939"
      ],
      "opacity": 0.122,
      "size": {
        "min": 218,
        "max": 449
      },
      "duration": {
        "min": 48,
        "max": 74
      },
      "travel": {
        "x": 13,
        "y": -2
      },
      "position": {
        "x": -3,
        "y": 14
      },
      "blur": 51,
      "glow": 0,
      "rotation": 0,
      "depth": 0.82,
      "seed": 204338
    }
  ]
}
```

`count`, `colors`, `size`, `duration` and `opacity` control density, appearance and timing. `animation.speed` multiplies movement speed; `parallax.pointer` uses pixels and `parallax.scroll` uses a scroll ratio. Set both `animation.enabled` and `parallax.enabled` to `false` for a static composition. Keep the pause button available for moving backgrounds.

## Usage

Set it as the default theme in `gitpagedocs/config.json`:

```json
{ "site": { "defaultTheme": "sunlit-linen-light" } }
```

Or preview it on any Git Page Docs site via the URL parameter `?theme=sunlit-linen-light`.
